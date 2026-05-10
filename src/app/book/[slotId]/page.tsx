import { notFound } from "next/navigation";
import Link from "next/link";
import { getSlot } from "@/lib/actions/physicians";
import BookingForm from "@/components/BookingForm";

type Props = {
  params: Promise<{ slotId: string }>;
};

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function formatTime(date: Date): string {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export default async function BookingPage({ params }: Props) {
  const { slotId } = await params;
  const slot = await getSlot(slotId);

  if (!slot) notFound();

  const dateStr = formatDate(slot.startTime);
  const timeStr = `${formatTime(slot.startTime)} – ${formatTime(slot.endTime)}`;

  return (
    <div>
      <Link
        href={`/physicians/${slot.physician.id}`}
        className="text-sm text-gray-500 hover:text-blue-600 transition-colors"
      >
        ← Back to {slot.physician.name}
      </Link>

      <div className="mt-4 bg-white border border-gray-200 rounded-lg p-6">
        <h1 className="text-xl font-bold text-gray-900">Book Appointment</h1>
        <div className="mt-3 flex flex-col gap-1 text-sm text-gray-600">
          <p>
            <span className="font-medium text-gray-800">{slot.physician.name}</span>
            {" · "}
            {slot.physician.specialty}
          </p>
          <p>{dateStr}</p>
          <p>{timeStr}</p>
        </div>
      </div>

      <div className="mt-6 bg-white border border-gray-200 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-6">Your details</h2>
        <BookingForm slotId={slotId} />
      </div>
    </div>
  );
}
