import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Staff Login",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="relative flex min-h-[80vh] items-center justify-center overflow-hidden bg-neutral-50 px-4 py-16">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: "radial-gradient(circle, #0f3d2e 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      <div className="relative w-full max-w-sm">
        <div className="mb-6 text-center">
          <Link href="/" className="text-xs font-semibold uppercase tracking-wider text-brand-700 hover:underline">
            &larr; Back to AVENUE JAM
          </Link>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-700 text-sm font-bold text-white">
              AJ
            </div>
            <div>
              <h1 className="text-xl font-bold text-neutral-900">Staff Login</h1>
              <p className="text-xs text-neutral-500">National &amp; regional staff portal</p>
            </div>
          </div>

          <div className="mt-7">
            <LoginForm variant="staff" />
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-neutral-500">
          Chapter officer?{" "}
          <Link href="/chapter-login" className="font-medium text-brand-700 hover:underline">
            Go to Chapter Login
          </Link>
        </p>
      </div>
    </div>
  );
}
