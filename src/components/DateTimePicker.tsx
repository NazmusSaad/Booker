"use client";

import { useState, useMemo } from "react";
import Link from "next/link";

// Slots arrive as ISO strings (Date objects are not serializable across the
// server→client boundary in the App Router).
export type SlotData = {
  id: string;
  startTime: string;
  endTime: string;
};

type Props = {
  slots: SlotData[];
};

const DAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

// Build a YYYY-MM-DD key from a local date — used for calendar day cells
// and for grouping slots. Both must use the same method to match.
function localDateKey(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

// Parse a YYYY-MM-DD key as local midnight so toLocaleDateString is correct
function labelFromKey(key: string): string {
  return new Date(`${key}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function DateTimePicker({ slots }: Props) {
  // Group slots by local date key
  const slotsByDate = useMemo(() => {
    const map = new Map<string, SlotData[]>();
    for (const slot of slots) {
      const key = localDateKey(slot.startTime);
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(slot);
    }
    return map;
  }, [slots]);

  const availableDates = useMemo(() => new Set(slotsByDate.keys()), [slotsByDate]);

  // Initialise to first available slot's date and month (lazy — runs once)
  const [selectedDate, setSelectedDate] = useState<string | null>(() =>
    slots.length > 0 ? localDateKey(slots[0].startTime) : null
  );

  const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
    if (slots.length === 0) return new Date();
    const key = localDateKey(slots[0].startTime);
    const [y, m] = key.split("-").map(Number);
    return new Date(y, m - 1, 1);
  });

  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const todayKey = localDateKey(new Date().toISOString());

  const now = new Date();
  const canGoBack =
    year > now.getFullYear() || month > now.getMonth();

  const selectedSlots = selectedDate ? (slotsByDate.get(selectedDate) ?? []) : [];

  if (slots.length === 0) {
    return (
      <div className="mt-6 text-center py-12 bg-white border border-gray-200 rounded-lg">
        <p className="text-gray-500">No available appointments for this provider.</p>
        <p className="text-sm text-gray-400 mt-1">
          Check back later or choose another physician.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">Available Appointments</h2>

      <div className="flex flex-col sm:flex-row gap-4 items-start">
        {/* ── Calendar panel ── */}
        <div className="w-full sm:w-72 shrink-0 bg-white border border-gray-200 rounded-lg p-4">
          {/* Month header */}
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={() => setCalendarMonth(new Date(year, month - 1, 1))}
              disabled={!canGoBack}
              aria-label="Previous month"
              className="p-1.5 rounded hover:bg-gray-100 text-gray-500 disabled:opacity-25 disabled:cursor-not-allowed transition-colors"
            >
              ←
            </button>
            <span className="text-sm font-semibold text-gray-800 select-none">
              {MONTH_NAMES[month]} {year}
            </span>
            <button
              onClick={() => setCalendarMonth(new Date(year, month + 1, 1))}
              aria-label="Next month"
              className="p-1.5 rounded hover:bg-gray-100 text-gray-500 transition-colors"
            >
              →
            </button>
          </div>

          {/* Day-of-week headers */}
          <div className="grid grid-cols-7 mb-1">
            {DAY_LABELS.map((d) => (
              <div
                key={d}
                className="text-center text-xs font-medium text-gray-400 py-1 select-none"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7">
            {/* Leading empty cells */}
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`pad-${i}`} className="py-0.5" />
            ))}

            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
              const isAvailable = availableDates.has(key);
              const isSelected = selectedDate === key;
              const isToday = todayKey === key;

              let btnCls =
                "w-8 h-8 flex items-center justify-center text-sm rounded-full select-none ";
              if (isSelected) {
                btnCls += "bg-blue-600 text-white font-semibold";
              } else if (isAvailable) {
                btnCls += "text-gray-900 cursor-pointer hover:bg-blue-50";
              } else {
                btnCls += "text-gray-300 cursor-default";
              }

              // Today dot: visible below the number; white when selected
              const dotCls = `w-1 h-1 rounded-full mt-0.5 ${
                isToday
                  ? isSelected
                    ? "bg-white/70"
                    : "bg-blue-500"
                  : "invisible"
              }`;

              return (
                <div key={key} className="flex flex-col items-center py-0.5">
                  <button
                    onClick={() => isAvailable && setSelectedDate(key)}
                    disabled={!isAvailable}
                    aria-label={`${MONTH_NAMES[month]} ${day}`}
                    className={btnCls}
                  >
                    {day}
                  </button>
                  <div className={dotCls} aria-hidden="true" />
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Time slots panel ── */}
        <div className="flex-1 w-full">
          {!selectedDate ? (
            <div className="flex items-center justify-center py-16 bg-white border border-gray-200 rounded-lg text-sm text-gray-400">
              Select a date to see available times.
            </div>
          ) : selectedSlots.length === 0 ? (
            <div className="flex items-center justify-center py-16 bg-white border border-gray-200 rounded-lg text-sm text-gray-400">
              No available times on this date.
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <p className="text-sm font-medium text-gray-500 mb-3">
                {labelFromKey(selectedDate)}
              </p>
              <div className="flex flex-col gap-2">
                {selectedSlots.map((slot) => (
                  <Link
                    key={slot.id}
                    href={`/book/${slot.id}`}
                    className="block text-center px-4 py-2.5 border border-gray-200 rounded-md text-sm text-gray-800 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-700 transition-colors"
                  >
                    {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
