import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Staff Login",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center px-4 py-16">
      <h1 className="text-2xl font-bold text-neutral-900">Staff Login</h1>
      <p className="mt-1 text-sm text-neutral-500">
        For national and regional staff. Chapter officers should use{" "}
        <Link href="/chapter-login" className="text-brand-700 hover:underline">
          Chapter Login
        </Link>{" "}
        instead.
      </p>
      <div className="mt-8">
        <LoginForm variant="staff" />
      </div>
    </div>
  );
}
