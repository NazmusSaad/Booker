import { cookies } from "next/headers";
import { COOKIE_NAME } from "@/lib/auth";
import { logout } from "@/lib/actions/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const isAuthenticated = !!cookieStore.get(COOKIE_NAME)?.value;

  return (
    <div>
      <div className="mb-6 pb-4 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Admin</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage appointments</p>
        </div>
        {isAuthenticated && (
          <form action={logout}>
            <button
              type="submit"
              className="text-sm text-gray-500 hover:text-red-600 transition-colors"
            >
              Sign out
            </button>
          </form>
        )}
      </div>
      {children}
    </div>
  );
}
