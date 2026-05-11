import { notFound } from "next/navigation";
import Link from "next/link";
import { getBooking } from "@/lib/actions/bookings";
import BookingStatusBadge from "@/components/BookingStatusBadge";
import StatusControls from "@/components/StatusControls";

type Props = {
  params: Promise<{ id: string }>;
};

function formatDateTime(date: Date): string {
  return new Date(date).toLocaleString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function Row({
  label,
  value,
  breakAll = false,
}: {
  label: string;
  value: string;
  breakAll?: boolean;
}) {
  return (
    <div className="flex gap-4 py-3 border-b border-gray-100 last:border-0">
      <span className="w-36 shrink-0 text-sm text-gray-500">{label}</span>
      <span
        className={`flex-1 min-w-0 text-sm text-gray-900 ${
          breakAll ? "break-all" : "break-words"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export default async function AdminBookingDetailPage({ params }: Props) {
  const { id } = await params;
  const booking = await getBooking(id);

  if (!booking) notFound();

  const { timeSlot } = booking;
  const { physician } = timeSlot;

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <Link
          href="/admin"
          className="text-sm text-gray-500 hover:text-blue-600 transition-colors"
        >
          ← All bookings
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 break-words">
          {booking.patientName}
        </h2>
        <BookingStatusBadge status={booking.status} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Patient details */}
        <div className="bg-white border border-gray-200 rounded-lg p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
            Patient
          </p>
          <Row label="Name" value={booking.patientName} />
          <Row label="Email" value={booking.patientEmail} breakAll />
          <Row label="Phone" value={booking.patientPhone} />
          <Row label="Date of birth" value={formatDate(booking.dateOfBirth)} />
          <Row label="Reason for visit" value={booking.reasonForVisit} />
        </div>

        {/* Appointment details */}
        <div className="flex flex-col gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
              Appointment
            </p>
            <Row label="Physician" value={physician.name} />
            <Row label="Specialty" value={physician.specialty} />
            <Row label="Date & time" value={formatDateTime(timeSlot.startTime)} />
            <Row label="Booking ref" value={booking.id} breakAll />
          </div>

          {/* Status management */}
          <div className="bg-white border border-gray-200 rounded-lg p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-3">
              Status
            </p>
            <div className="mb-4">
              <BookingStatusBadge status={booking.status} />
            </div>
            <StatusControls bookingId={booking.id} currentStatus={booking.status} />
          </div>
        </div>
      </div>
    </div>
  );
}
