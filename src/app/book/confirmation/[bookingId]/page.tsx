import { notFound } from "next/navigation";
import Link from "next/link";
import { getBooking } from "@/lib/actions/bookings";
import BookingStatusBadge from "@/components/BookingStatusBadge";

type Props = {
  params: Promise<{ bookingId: string }>;
};

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatTime(date: Date): string {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default async function ConfirmationPage({ params }: Props) {
  const { bookingId } = await params;
  const booking = await getBooking(bookingId);

  if (!booking) notFound();

  const { timeSlot } = booking;
  const { physician } = timeSlot;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Booking received</h1>
        <BookingStatusBadge status={booking.status} />
      </div>

      <div className="bg-white border border-gray-200 rounded-lg divide-y divide-gray-100">
        <div className="p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-3">
            Appointment
          </p>
          <p className="font-semibold text-gray-900 break-words">{physician.name}</p>
          <p className="text-sm text-blue-600 mt-0.5">{physician.specialty}</p>
          <p className="text-sm text-gray-600 mt-2">{formatDate(timeSlot.startTime)}</p>
          <p className="text-sm text-gray-600">
            {formatTime(timeSlot.startTime)} – {formatTime(timeSlot.endTime)}
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-3">
            Patient
          </p>
          <p className="text-sm text-gray-800 font-medium break-words">
            {booking.patientName}
          </p>
          <p className="text-sm text-gray-500 mt-0.5 break-all">{booking.patientEmail}</p>
          <p className="text-sm text-gray-500">{booking.patientPhone}</p>
        </div>

        <div className="p-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-1">
            Reason for visit
          </p>
          <p className="text-sm text-gray-600 break-words">{booking.reasonForVisit}</p>
        </div>
      </div>

      <p className="mt-4 text-xs text-gray-400 break-all">
        Reference: <span className="font-mono">{booking.id}</span>
      </p>

      <div className="mt-8">
        <Link href="/" className="text-sm text-blue-600 hover:underline">
          ← Book another appointment
        </Link>
      </div>
    </div>
  );
}
