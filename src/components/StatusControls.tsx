"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BookingStatus } from "@prisma/client";
import { updateBookingStatus } from "@/lib/actions/bookings";

type Props = {
  bookingId: string;
  currentStatus: BookingStatus;
};

export default function StatusControls({ bookingId, currentStatus }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleUpdate(status: BookingStatus) {
    setError(null);
    startTransition(async () => {
      const result = await updateBookingStatus(bookingId, status);
      if (result.success) {
        router.refresh();
      } else {
        setError(result.error);
      }
    });
  }

  if (currentStatus === BookingStatus.CANCELLED) {
    return (
      <p className="text-sm text-gray-500 italic">This booking has been cancelled.</p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
      <div className="flex gap-3">
        {currentStatus === BookingStatus.PENDING && (
          <button
            onClick={() => handleUpdate(BookingStatus.CONFIRMED)}
            disabled={isPending}
            className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? "Updating…" : "Confirm"}
          </button>
        )}
        <button
          onClick={() => handleUpdate(BookingStatus.CANCELLED)}
          disabled={isPending}
          className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? "Updating…" : "Cancel"}
        </button>
      </div>
    </div>
  );
}
