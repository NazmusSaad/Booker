import { BookingStatus } from "@prisma/client";

type Props = {
  status: BookingStatus;
};

const styles: Record<BookingStatus, { label: string; className: string }> = {
  PENDING: {
    label: "Pending",
    className: "bg-yellow-100 text-yellow-800 border-yellow-200",
  },
  CONFIRMED: {
    label: "Confirmed",
    className: "bg-green-100 text-green-800 border-green-200",
  },
  CANCELLED: {
    label: "Cancelled",
    className: "bg-gray-100 text-gray-600 border-gray-200",
  },
};

export default function BookingStatusBadge({ status }: Props) {
  const { label, className } = styles[status];
  return (
    <span
      className={`inline-block rounded-full border px-3 py-0.5 text-xs font-semibold ${className}`}
    >
      {label}
    </span>
  );
}
