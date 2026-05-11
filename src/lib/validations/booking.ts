import { z } from "zod";

export const bookingSchema = z.object({
  patientName: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name must be 80 characters or fewer"),
  patientEmail: z
    .string()
    .email("Invalid email address")
    .max(120, "Email must be 120 characters or fewer"),
  patientPhone: z
    .string()
    .min(7, "Phone number must be at least 7 digits")
    .max(30, "Phone number is too long")
    .regex(/^[\d\s\-\+\(\)]+$/, "Invalid phone number format"),
  dateOfBirth: z
    .string()
    .min(1, "Date of birth is required")
    .refine((val) => {
      const date = new Date(val);
      return !isNaN(date.getTime());
    }, "Invalid date")
    .refine((val) => {
      return new Date(val) < new Date();
    }, "Date of birth must be in the past"),
  reasonForVisit: z
    .string()
    .min(5, "Please describe your reason for visit (at least 5 characters)")
    .max(500, "Reason for visit must be 500 characters or fewer"),
});

export type BookingFormData = z.infer<typeof bookingSchema>;
