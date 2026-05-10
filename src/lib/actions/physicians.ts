"use server";

import { prisma } from "@/lib/prisma";

export async function getPhysicians() {
  return prisma.physician.findMany({
    select: {
      id: true,
      name: true,
      specialty: true,
      bio: true,
    },
    orderBy: { name: "asc" },
  });
}

export async function getPhysician(id: string) {
  return prisma.physician.findUnique({
    where: { id },
  });
}

export async function getSlot(slotId: string) {
  return prisma.timeSlot.findUnique({
    where: { id: slotId },
    include: { physician: true },
  });
}

// Returns future slots for a physician with no active booking.
// A slot is available when it has no Booking row at all.
// Cancelled bookings lock the slot for the MVP — slot re-opening is
// out of scope to avoid upsert complexity.
export async function getAvailableSlots(physicianId: string) {
  return prisma.timeSlot.findMany({
    where: {
      physicianId,
      startTime: { gt: new Date() },
      booking: { is: null },
    },
    include: {
      physician: true,
    },
    orderBy: { startTime: "asc" },
  });
}
