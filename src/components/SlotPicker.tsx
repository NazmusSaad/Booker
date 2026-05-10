import Link from "next/link";

type Slot = {
  id: string;
  startTime: Date;
  endTime: Date;
};

type Props = {
  slots: Slot[];
};

function formatDateHeading(date: Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function formatTimeRange(start: Date, end: Date): string {
  const fmt = (d: Date) =>
    new Date(d).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  return `${fmt(start)} – ${fmt(end)}`;
}

function groupByDate(slots: Slot[]): Map<string, Slot[]> {
  const map = new Map<string, Slot[]>();
  for (const slot of slots) {
    const key = formatDateHeading(slot.startTime);
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(slot);
  }
  return map;
}

export default function SlotPicker({ slots }: Props) {
  if (slots.length === 0) {
    return (
      <div className="mt-6 text-center py-12 bg-white border border-gray-200 rounded-lg">
        <p className="text-gray-500">No available appointments for this provider.</p>
        <p className="text-sm text-gray-400 mt-1">Check back later or choose another physician.</p>
      </div>
    );
  }

  const grouped = groupByDate(slots);

  return (
    <div className="mt-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Available Appointments</h2>
      <div className="flex flex-col gap-6">
        {Array.from(grouped.entries()).map(([dateLabel, daySlots]) => (
          <div key={dateLabel}>
            <p className="text-sm font-medium text-gray-500 mb-2">{dateLabel}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {daySlots.map((slot) => (
                <Link
                  key={slot.id}
                  href={`/book/${slot.id}`}
                  className="block text-center text-sm px-3 py-2 bg-white border border-gray-200 rounded-md hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                >
                  {formatTimeRange(slot.startTime, slot.endTime)}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
