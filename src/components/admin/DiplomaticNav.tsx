import Link from "next/link";
import { logout } from "@/lib/actions/logout";

const LINKS = [
  { href: "/admin/diplomatic", label: "Overview" },
  { href: "/admin/diplomatic/representatives", label: "Representatives" },
  { href: "/admin/diplomatic/delegations", label: "Delegations" },
  { href: "/admin/diplomatic/partnerships", label: "Partnerships" },
  { href: "/admin/diplomatic/applications", label: "Applications" },
  { href: "/admin/diplomatic/events", label: "Events" },
  { href: "/admin/diplomatic/news", label: "News" },
];

export function DiplomaticNav({ userName }: { userName: string }) {
  return (
    <div className="border-b border-neutral-200 bg-neutral-50">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <nav className="flex flex-wrap items-center gap-2">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-100"
            >
              {link.label}
            </Link>
          ))}
          <span className="ml-1 rounded-full bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-800">
            Diplomatic Section
          </span>
        </nav>
        <div className="flex items-center gap-3 text-sm text-neutral-600">
          <span className="font-medium">{userName}</span>
          <form action={logout}>
            <button type="submit" className="font-medium text-brand-700 hover:underline">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
