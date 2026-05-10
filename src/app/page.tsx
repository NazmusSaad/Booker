import { getPhysicians } from "@/lib/actions/physicians";
import PhysicianCard from "@/components/PhysicianCard";

export default async function HomePage() {
  const physicians = await getPhysicians();

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Book an Appointment</h1>
      <p className="text-gray-500 mb-8">Select a physician to see available times.</p>

      {physicians.length === 0 ? (
        <p className="text-center text-gray-500 py-16">No physicians available at this time.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {physicians.map((physician) => (
            <PhysicianCard key={physician.id} physician={physician} />
          ))}
        </div>
      )}
    </div>
  );
}
