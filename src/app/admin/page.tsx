import Link from "next/link";
import { BookingStatus } from "@prisma/client";
import { getBookings } from "@/lib/actions/bookings";
import BookingStatusBadge from "@/components/BookingStatusBadge";

type Props = {
  searchParams: Promise<{ status?: string }>;
};

const STATUS_FILTERS: { label: string; value: BookingStatus | "ALL" }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: BookingStatus.PENDING },
  { label: "Confirmed", value: BookingStatus.CONFIRMED },
  { label: "Cancelled", value: BookingStatus.CANCELLED },
];

function parseStatus(raw: string | undefined): BookingStatus | undefined {
  if (raw === "PENDING") return BookingStatus.PENDING;
  if (raw === "CONFIRMED") return BookingStatus.CONFIRMED;
  if (raw === "CANCELLED") return BookingStatus.CANCELLED;
  return undefined;
}

function formatDateTime(date: Date): string {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default async function AdminPage({ searchParams }: Props) {
  const { status: rawStatus } = await searchParams;
  const status = parseStatus(rawStatus);

  const bookings = await getBookings(status ? { status } : undefined);

  const activeFilter = rawStatus ?? "ALL";

  return (
    <div>
      {/* Status filter */}
      <div className="flex gap-2 mb-6">
        {STATUS_FILTERS.map((f) => {
          const href = f.value === "ALL" ? "/admin" : `/admin?status=${f.value}`;
          const isActive = activeFilter === f.value;
          return (
            <Link
              key={f.value}
              href={href}
              className={[
                "rounded-full px-3 py-1 text-sm font-medium transition-colors",
                isActive
                  ? "bg-gray-900 text-white"
                  : "bg-white border border-gray-200 text-gray-600 hover:border-gray-400",
              ].join(" ")}
            >
              {f.label}
            </Link>
          );
        })}
        <span className="ml-auto text-sm text-gray-400 self-center">
          {bookings.length} {bookings.length === 1 ? "booking" : "bookings"}
        </span>
      </div>

      {/* Empty state */}
      {bookings.length === 0 && (
        <div className="text-center py-16 bg-white border border-gray-200 rounded-lg">
          <p className="text-gray-500">No bookings found.</p>
          {status && (
            <Link href="/admin" className="text-sm text-blue-600 hover:underline mt-2 inline-block">
              Clear filter
            </Link>
          )}
        </div>
      )}

      {/* Booking table */}
      {bookings.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm table-fixed">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="w-[26%] text-left px-4 py-3 font-medium text-gray-600">Patient</th>
                <th className="w-[22%] text-left px-4 py-3 font-medium text-gray-600">Physician</th>
                <th className="w-[30%] text-left px-4 py-3 font-medium text-gray-600">Appointment</th>
                <th className="w-[14%] text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="w-[8%] px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {bookings.map((booking) => (
                <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 max-w-0">
                    <span className="block truncate font-medium text-gray-900">
                      {booking.patientName}
                    </span>
                  </td>
                  <td className="px-4 py-3 max-w-0">
                    <span className="block truncate text-gray-600">
                      {booking.timeSlot.physician.name}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600">
                    {formatDateTime(booking.timeSlot.startTime)}
                  </td>
                  <td className="px-4 py-3">
                    <BookingStatusBadge status={booking.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/admin/bookings/${booking.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
