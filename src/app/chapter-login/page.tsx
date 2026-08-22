import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/LoginForm";

export const metadata: Metadata = {
  title: "Chapter Login",
  robots: { index: false, follow: false },
};

export default function ChapterLoginPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-sm flex-col justify-center px-4 py-16">
      <h1 className="text-2xl font-bold text-neutral-900">Chapter Login</h1>
      <p className="mt-1 text-sm text-neutral-500">
        For chapter officers/leadership (resource library and chapter dashboard access). National and regional
        staff should use{" "}
        <Link href="/admin/login" className="text-brand-700 hover:underline">
          Staff Login
        </Link>{" "}
        instead.
      </p>
      <div className="mt-8">
        <LoginForm variant="chapter" />
      </div>
    </div>
  );
}
