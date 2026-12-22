import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { Card } from "@/components/ui/card";
import { CloverLogo } from "@/components/ui/CloverLogo";

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0a0e0c] px-4 py-10">
      <Card className="w-full max-w-md rounded-2xl p-6 sm:p-8 bg-[#111714] border-[#1e2a23]">
        <div className="text-center flex flex-col items-center">
          <CloverLogo variant="full" size="lg" className="mb-4" />
          <h1 className="text-2xl font-extrabold tracking-tight text-white font-heading">
            Login Admin
          </h1>
          <p className="mt-1.5 text-sm text-[#9eb0a6]">
            Masuk untuk mengelola pesanan, rekening, dan pengaturan toko.
          </p>
        </div>

        <AdminLoginForm />
      </Card>
    </div>
  );
}
