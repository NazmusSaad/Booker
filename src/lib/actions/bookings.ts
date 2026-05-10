"use server";

import { revalidatePath } from "next/cache";
import { BookingStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { bookingSchema } from "@/lib/validations/booking";

export type BookingFilters = {
  status?: BookingStatus;
  physicianId?: string;
};

type CreateBookingResult =
  | { success: true; bookingId: string }
  | { success: false; error: string; fieldErrors?: Record<string, string[]> };

type UpdateStatusResult =
  | { success: true }
  | { success: false; error: string };

// PENDING → CONFIRMED or CANCELLED
// CONFIRMED → CANCELLED
// CANCELLED → nothing
const ALLOWED_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  [BookingStatus.PENDING]: [BookingStatus.CONFIRMED, BookingStatus.CANCELLED],
  [BookingStatus.CONFIRMED]: [BookingStatus.CANCELLED],
  [BookingStatus.CANCELLED]: [],
};

export async function createBooking(
  slotId: string,
  formData: FormData
): Promise<CreateBookingResult> {
  const raw = {
    patientName: formData.get("patientName"),
    patientEmail: formData.get("patientEmail"),
    patientPhone: formData.get("patientPhone"),
    dateOfBirth: formData.get("dateOfBirth"),
    reasonForVisit: formData.get("reasonForVisit"),
  };

  const parsed = bookingSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the errors below.",
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  const data = parsed.data;

  try {
    const booking = await prisma.$transaction(async (tx) => {
      const slot = await tx.timeSlot.findUnique({
        where: { id: slotId },
        include: { booking: true },
      });

      if (!slot) {
        throw new Error("SLOT_NOT_FOUND");
      }

      // booking !== null means an active booking exists (we never re-open cancelled slots)
      if (slot.booking !== null) {
        throw new Error("SLOT_TAKEN");
      }

      return tx.booking.create({
        data: {
          timeSlotId: slotId,
          patientName: data.patientName,
          patientEmail: data.patientEmail,
          patientPhone: data.patientPhone,
          dateOfBirth: new Date(data.dateOfBirth),
          reasonForVisit: data.reasonForVisit,
          status: BookingStatus.PENDING,
        },
      });
    });

    return { success: true, bookingId: booking.id };
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "SLOT_NOT_FOUND") {
        return { success: false, error: "This slot could not be found." };
      }
      if (error.message === "SLOT_TAKEN") {
        return {
          success: false,
          error: "This slot is no longer available. Please choose another time.",
        };
      }
    }
    // Race condition: two requests passed the availability check simultaneously;
    // the unique constraint on Booking.timeSlotId catches the loser.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        success: false,
        error: "This slot is no longer available. Please choose another time.",
      };
    }
    console.error("[createBooking]", error);
    return { success: false, error: "Something went wrong. Please try again." };
  }
}

export async function getBooking(bookingId: string) {
  return prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      timeSlot: {
        include: { physician: true },
      },
    },
  });
}

export async function getBookings(filters?: BookingFilters) {
  return prisma.booking.findMany({
    where: {
      ...(filters?.status !== undefined ? { status: filters.status } : {}),
      ...(filters?.physicianId !== undefined
        ? { timeSlot: { physicianId: filters.physicianId } }
        : {}),
    },
    include: {
      timeSlot: {
        include: { physician: true },
      },
    },
    orderBy: {
      timeSlot: { startTime: "asc" },
    },
  });
}

export async function updateBookingStatus(
  bookingId: string,
  status: BookingStatus
): Promise<UpdateStatusResult> {
  try {
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      return { success: false, error: "Booking not found." };
    }

    if (!ALLOWED_TRANSITIONS[booking.status].includes(status)) {
      return {
        success: false,
        error: `Cannot change a ${booking.status} booking to ${status}.`,
      };
    }

    await prisma.booking.update({
      where: { id: bookingId },
      data: { status },
    });

    revalidatePath("/admin");
    revalidatePath(`/admin/bookings/${bookingId}`);

    return { success: true };
  } catch (error) {
    console.error("[updateBookingStatus]", error);
    return { success: false, error: "Something went wrong. Please try again." };
  }
}
