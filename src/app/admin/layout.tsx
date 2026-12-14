import { AdminHeader } from "@/components/admin/AdminHeader";

export const dynamic = "force-dynamic";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#111613] text-foreground overflow-x-hidden">
      <AdminHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-3.5 py-4 sm:p-6">{children}</main>
    </div>
  );
}
