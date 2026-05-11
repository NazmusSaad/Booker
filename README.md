# Booker — Patient Appointment Booking

A work-sample application demonstrating a patient appointment booking flow with an admin management view. Built as a technical exercise; not intended for clinical or production use.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Server Actions) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| ORM | Prisma 7 |
| Database | SQLite via `better-sqlite3` driver adapter |
| Validation | Zod |

---

## Setup

**Prerequisites:** Node.js 18 or later.

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file and set values
cp .env.example .env
# Edit .env — set ADMIN_PASSWORD to something you'll remember

# 3. Create the database and apply the schema
npx prisma migrate dev --name init

# 4. Seed physicians, time slots, and two sample bookings
npx prisma db seed

# 5. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

**Admin panel:** [http://localhost:3000/admin](http://localhost:3000/admin)  
**Demo password:** `admin` by default, or whatever you set as `ADMIN_PASSWORD` in `.env`.

---

## What Was Built

### Patient flow
- **Physician list (`/`)** — browse seeded physicians with specialty and bio
- **Physician detail (`/physicians/[id]`)** — view available appointment slots grouped by day; already-booked slots are hidden
- **Booking form (`/book/[slotId]`)** — enter name, email, phone, date of birth, and reason for visit; field-level validation runs before submission
- **Confirmation (`/book/confirmation/[bookingId]`)** — shows appointment summary and a Pending status badge

### Admin flow
- **Booking list (`/admin`)** — table of all bookings with patient name, physician, appointment time, and status badge; filterable by status (All / Pending / Confirmed / Cancelled)
- **Booking detail (`/admin/bookings/[id]`)** — full patient and appointment information; confirm or cancel the booking inline
- **Auth (`/admin/login`)** — password-protected; session stored in an HttpOnly cookie

## Demo Flow

1. Visit `/` and choose a physician.
2. Select an available appointment slot.
3. Fill out the patient details form.
4. Submit the booking and view the confirmation page.
5. Go to `/admin/login` and sign in with the demo password.
6. Review the booking in `/admin`.
7. Confirm or cancel the booking from the admin detail page.

### Data
- 3 seeded physicians (Cardiology, General Practice, Dermatology)
- 90 slots per physician across 30 days at 09:00, 11:00, and 14:00 (30-minute duration); a production system would make this booking window configurable per physician
- 2 pre-seeded bookings (one Pending, one Confirmed) so the admin view is populated on first run

---

## Data Model

```
Physician
  id, name, specialty, bio

TimeSlot
  id, physicianId → Physician
  startTime, endTime

Booking
  id, timeSlotId → TimeSlot  (@unique)
  patientName, patientEmail, patientPhone
  dateOfBirth, reasonForVisit
  status: PENDING | CONFIRMED | CANCELLED
  createdAt, updatedAt
```

Patient information is stored directly on `Booking` rather than in a separate `Patient` table. This keeps the model flat and avoids persistent patient identity, which is intentional for this scope.

---

## Key Decisions

### Server Actions over API routes
All data mutations use Next.js Server Actions called directly from Server Components or Client Components. This removes the need for a separate API layer and keeps the data flow co-located with the pages that use it.

### Double-booking prevention
Two layers protect against the same slot being booked twice:

1. **Application check (inside a transaction):** `createBooking` reads the slot and verifies no active booking exists before inserting. If the slot is taken, it returns a user-friendly error.
2. **Database constraint (last line of defence):** `Booking.timeSlotId` carries a `@unique` constraint. If two requests pass the application check simultaneously, the database rejects the second insert with a `P2002` error, which is caught and surfaced as the same "slot no longer available" message.

### Cancelled slots stay locked
When a booking is cancelled, the `Booking` row is updated to `CANCELLED` but not deleted. Because of the `@unique` constraint on `timeSlotId`, that slot cannot be rebooked without an upsert pattern. For this scope, the simpler rule is: a cancelled slot stays locked. A production system would either delete the booking on cancellation (freeing the slot) or implement an explicit "reopen slot" admin action.

### Admin authentication
I added lightweight password-based protection for the admin routes so patient booking details are not publicly visible in the demo. This is intentionally simple for the work sample. In production, I would replace it with proper user accounts, role-based access control, session management, audit logging, and rate limiting.

---

## Known Limitations

- **Single shared admin password.** No per-user accounts, roles, or audit trail.
- **Cookie security.** The cookie value is `sha256(ADMIN_PASSWORD)`. It does not rotate unless the password changes. If the cookie is leaked, it grants access until the password is rotated.
- **No rate limiting.** The login form is not protected against brute force.
- **No email or SMS notifications.** Patients receive no confirmation outside the in-app confirmation page.
- **Slots are seeded relative to the run date.** Re-running `npx prisma db seed` regenerates all slots anchored to the current day.
- **Single timezone.** All times are stored and displayed in the server's local timezone. Multi-timezone support is not implemented.
- **Not HIPAA-compliant.** Patient data is stored in plaintext SQLite with no encryption at rest, audit logging, or access controls appropriate for protected health information.

---

## Future Improvements

1. **Email confirmations** — send a confirmation email to patients on booking and a notification to the physician on new bookings (e.g., via Resend or SendGrid)
2. **Cancellation re-opens slots** — delete the `Booking` row on cancellation so the slot becomes available again
3. **Patient-facing cancellation** — allow patients to cancel their own booking via a link in their confirmation email
4. **Slot management UI** — let admins add, remove, or block time slots without touching the seed script
5. **Rate limiting on login** — protect the admin login form against brute-force attacks
6. **Multi-timezone support** — store all times in UTC and convert for display based on user timezone
7. **iCal export** — let patients add their appointment to a calendar app
