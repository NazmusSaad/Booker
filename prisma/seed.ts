import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient, BookingStatus } from "@prisma/client";

const adapter = new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const PHYSICIANS = [
  {
    name: "Dr. Sarah Chen",
    specialty: "Cardiology",
    bio: "Board-certified cardiologist with 15 years of experience in preventive cardiology and heart failure management.",
  },
  {
    name: "Dr. James Okafor",
    specialty: "General Practice",
    bio: "Family medicine physician focused on preventive care, chronic disease management, and patient education.",
  },
  {
    name: "Dr. Maria Lopez",
    specialty: "Dermatology",
    bio: "Dermatologist specializing in medical and cosmetic dermatology, including skin cancer screening and acne treatment.",
  },
];

// 9:00, 11:00, 14:00 in 24-hour local time
const SLOT_HOURS = [9, 11, 14];

function buildSlotTimes(
  baseDate: Date,
  hour: number
): { startTime: Date; endTime: Date } {
  const startTime = new Date(baseDate);
  startTime.setHours(hour, 0, 0, 0);
  const endTime = new Date(startTime);
  endTime.setMinutes(30);
  return { startTime, endTime };
}

async function main() {
  console.log("Clearing existing data...");
  await prisma.booking.deleteMany();
  await prisma.timeSlot.deleteMany();
  await prisma.physician.deleteMany();

  console.log("Seeding physicians and slots...");

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const createdPhysicians = [];

  for (const data of PHYSICIANS) {
    const slots = [];
    for (let day = 0; day < 30; day++) {
      const date = new Date(today);
      date.setDate(today.getDate() + day);
      for (const hour of SLOT_HOURS) {
        slots.push(buildSlotTimes(date, hour));
      }
    }

    const physician = await prisma.physician.create({
      data: {
        name: data.name,
        specialty: data.specialty,
        bio: data.bio,
        slots: {
          create: slots,
        },
      },
      include: { slots: { orderBy: { startTime: "asc" } } },
    });

    createdPhysicians.push(physician);
    console.log(
      `  Created ${physician.name} with ${physician.slots.length} slots`
    );
  }

  console.log("Seeding pre-existing bookings...");

  // PENDING booking: Dr. Chen's slot on day 1 at 9:00 (index 3 = second day, first slot)
  const chenSlot = createdPhysicians[0].slots[3];
  await prisma.booking.create({
    data: {
      timeSlotId: chenSlot.id,
      patientName: "Alice Nguyen",
      patientEmail: "alice.nguyen@example.com",
      patientPhone: "555-0101",
      dateOfBirth: new Date("1985-03-22"),
      reasonForVisit: "Routine cardiac checkup and blood pressure review.",
      status: BookingStatus.PENDING,
    },
  });
  console.log("  Created PENDING booking for Alice Nguyen (Dr. Chen)");

  // CONFIRMED booking: Dr. Okafor's slot on day 1 at 11:00 (index 4 = second day, second slot)
  const okaforSlot = createdPhysicians[1].slots[4];
  await prisma.booking.create({
    data: {
      timeSlotId: okaforSlot.id,
      patientName: "Marcus Webb",
      patientEmail: "marcus.webb@example.com",
      patientPhone: "555-0202",
      dateOfBirth: new Date("1972-11-08"),
      reasonForVisit:
        "Annual physical exam and discussion of cholesterol levels.",
      status: BookingStatus.CONFIRMED,
    },
  });
  console.log("  Created CONFIRMED booking for Marcus Webb (Dr. Okafor)");

  console.log("\nSeed complete.");
  console.log(`  Physicians: ${createdPhysicians.length}`);
  console.log(`  Slots per physician: 90 (30 days × 3 slots)`);
  console.log(`  Total slots: ${createdPhysicians.length * 90}`);
  console.log(`  Pre-seeded bookings: 2 (1 PENDING, 1 CONFIRMED)`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
