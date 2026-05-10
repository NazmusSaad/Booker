"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createBooking } from "@/lib/actions/bookings";

type Props = {
  slotId: string;
};

type FieldErrors = Record<string, string[]>;

const today = new Date().toISOString().split("T")[0];

export default function BookingForm({ slotId }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [topError, setTopError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setTopError(null);
    setFieldErrors({});

    try {
      const formData = new FormData(e.currentTarget);
      const result = await createBooking(slotId, formData);

      if (result.success) {
        router.push(`/book/confirmation/${result.bookingId}`);
        return;
      }

      setTopError(result.error);
      if (result.fieldErrors) setFieldErrors(result.fieldErrors);
    } catch {
      setTopError("Something went wrong. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      {topError && (
        <div className="rounded-md bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {topError}
        </div>
      )}

      <Field label="Full name" htmlFor="patientName" error={fieldErrors.patientName?.[0]}>
        <input
          id="patientName"
          name="patientName"
          type="text"
          autoComplete="name"
          className={inputClass(!!fieldErrors.patientName)}
        />
      </Field>

      <Field label="Email address" htmlFor="patientEmail" error={fieldErrors.patientEmail?.[0]}>
        <input
          id="patientEmail"
          name="patientEmail"
          type="email"
          autoComplete="email"
          className={inputClass(!!fieldErrors.patientEmail)}
        />
      </Field>

      <Field label="Phone number" htmlFor="patientPhone" error={fieldErrors.patientPhone?.[0]}>
        <input
          id="patientPhone"
          name="patientPhone"
          type="tel"
          autoComplete="tel"
          className={inputClass(!!fieldErrors.patientPhone)}
        />
      </Field>

      <Field label="Date of birth" htmlFor="dateOfBirth" error={fieldErrors.dateOfBirth?.[0]}>
        <input
          id="dateOfBirth"
          name="dateOfBirth"
          type="date"
          max={today}
          className={inputClass(!!fieldErrors.dateOfBirth)}
        />
      </Field>

      <Field
        label="Reason for visit"
        htmlFor="reasonForVisit"
        error={fieldErrors.reasonForVisit?.[0]}
      >
        <textarea
          id="reasonForVisit"
          name="reasonForVisit"
          rows={3}
          className={inputClass(!!fieldErrors.reasonForVisit)}
        />
      </Field>

      <button
        type="submit"
        disabled={pending}
        className="mt-2 w-full bg-blue-600 text-white font-medium rounded-md px-4 py-2.5 hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {pending ? "Booking…" : "Book appointment"}
      </button>
    </form>
  );
}

function inputClass(hasError: boolean): string {
  return [
    "w-full rounded-md border px-3 py-2 text-sm text-gray-900",
    "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
    hasError ? "border-red-400 bg-red-50" : "border-gray-300 bg-white",
  ].join(" ");
}

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
