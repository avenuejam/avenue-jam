"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/lib/actions/logout";

type NavLink = { href: string; label: string };

const CONTENT_LINKS: NavLink[] = [
  { href: "/admin/chapters", label: "Chapters" },
  { href: "/admin/news", label: "News" },
  { href: "/admin/events", label: "Events" },
  { href: "/admin/resources", label: "Resources" },
  { href: "/admin/content", label: "Site Content" },
  { href: "/admin/partners", label: "Partners" },
];

const OPERATIONS_LINKS: NavLink[] = [
  { href: "/admin/applications", label: "Applications" },
  { href: "/admin/submissions", label: "Form Submissions" },
];

const ORG_LINKS: NavLink[] = [
  { href: "/admin/directory", label: "Directory" },
  { href: "/admin/documents", label: "Documents" },
  { href: "/admin/announcements", label: "Announcements" },
  { href: "/admin/reports", label: "Reports" },
  { href: "/admin/trash", label: "Trash" },
];

export function AdminNav({
  userName,
  canManageOperations,
  canManageUsers,
  canManageDiplomatic = false,
}: {
  userName: string;
  canManageOperations: boolean;
  canManageUsers: boolean;
  canManageDiplomatic?: boolean;
}) {
  const pathname = usePathname();

  const operationsLinks: NavLink[] = [
    ...OPERATIONS_LINKS,
    ...(canManageUsers ? [{ href: "/admin/users", label: "Users" }] : []),
    ...(canManageDiplomatic ? [{ href: "/admin/diplomatic", label: "Diplomatic" }] : []),
  ];

  const groups: { label: string; links: NavLink[] }[] = canManageOperations
    ? [
        { label: "Content", links: CONTENT_LINKS },
        { label: "Operations", links: operationsLinks },
        { label: "Organization", links: ORG_LINKS },
      ]
    : [{ label: "Content", links: CONTENT_LINKS }];

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function linkClass(active: boolean) {
    return active
      ? "rounded-full border border-brand-700 bg-brand-700 px-3 py-1.5 text-sm font-medium text-white"
      : "rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-sm font-medium text-neutral-700 hover:border-brand-200 hover:bg-brand-50 hover:text-brand-800";
  }

  return (
    <div className="sticky top-0 z-30 border-b border-neutral-200 bg-neutral-50/95 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/admin" className={linkClass(pathname === "/admin") + " font-semibold"}>
            Overview
          </Link>
          <div className="flex items-center gap-3 text-sm text-neutral-600">
            <Link href="/admin/account" className="font-medium hover:underline">
              {userName}
            </Link>
            <span className="text-neutral-300">|</span>
            <form action={logout}>
              <button type="submit" className="font-medium text-brand-700 hover:underline">
                Sign out
              </button>
            </form>
          </div>
        </div>

        <nav className="mt-3 flex flex-wrap gap-x-6 gap-y-2.5 border-t border-neutral-200/80 pt-3">
          {groups.map((group) => (
            <div key={group.label} className="flex flex-wrap items-center gap-2">
              <span className="mr-0.5 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
                {group.label}
              </span>
              {group.links.map((link) => (
                <Link key={link.href} href={link.href} className={linkClass(isActive(link.href))}>
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </div>
    </div>
  );
}
