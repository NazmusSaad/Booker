import { z } from "zod";

export const bookingSchema = z.object({
  patientName: z.string().min(1, "Name is required"),
  patientEmail: z.string().email("Invalid email address"),
  patientPhone: z
    .string()
    .min(7, "Phone number must be at least 7 digits")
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
    .min(10, "Please describe your reason for visit (at least 10 characters)"),
});

export type BookingFormData = z.infer<typeof bookingSchema>;
