import Link from "next/link";

type Props = {
  physician: {
    id: string;
    name: string;
    specialty: string;
    bio: string | null;
  };
};

export default function PhysicianCard({ physician }: Props) {
  return (
    <Link
      href={`/physicians/${physician.id}`}
      className="block bg-white border border-gray-200 rounded-lg p-6 hover:border-blue-400 hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">{physician.name}</h2>
          <p className="text-sm text-blue-600 font-medium mt-0.5">{physician.specialty}</p>
          {physician.bio && (
            <p className="text-sm text-gray-500 mt-2 leading-relaxed">{physician.bio}</p>
          )}
        </div>
        <span className="text-gray-400 text-sm mt-0.5 shrink-0 ml-4">View slots →</span>
      </div>
    </Link>
  );
}
