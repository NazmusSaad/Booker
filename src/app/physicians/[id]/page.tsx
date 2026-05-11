import { notFound } from "next/navigation";
import Link from "next/link";
import { getPhysician, getAvailableSlots } from "@/lib/actions/physicians";
import DateTimePicker from "@/components/DateTimePicker";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function PhysicianPage({ params }: Props) {
  const { id } = await params;

  const [physician, slots] = await Promise.all([
    getPhysician(id),
    getAvailableSlots(id),
  ]);

  if (!physician) notFound();

  // Serialize Date objects to ISO strings before passing to the client component.
  const slotData = slots.map((s) => ({
    id: s.id,
    startTime: s.startTime.toISOString(),
    endTime: s.endTime.toISOString(),
  }));

  return (
    <div>
      <Link href="/" className="text-sm text-gray-500 hover:text-blue-600 transition-colors">
        ← All physicians
      </Link>

      <div className="mt-4 bg-white border border-gray-200 rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900">{physician.name}</h1>
        <p className="text-blue-600 font-medium mt-0.5">{physician.specialty}</p>
        {physician.bio && (
          <p className="text-gray-500 mt-3 text-sm leading-relaxed">{physician.bio}</p>
        )}
      </div>

      <DateTimePicker slots={slotData} />
    </div>
  );
}
