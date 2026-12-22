import Link from "next/link";
import type { ReactNode } from "react";

export type DashboardLink = { label: string; href: string };

export function DashboardShell({ title, links, children }: { title: string; links: DashboardLink[]; children: ReactNode }) {
  return (
    <div className="flex w-full flex-col lg:flex-row">
      <aside className="border-b border-gray-200 bg-white lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <nav aria-label={`${title} menu`} className="flex gap-1 overflow-x-auto p-3 lg:sticky lg:top-24 lg:flex-col lg:p-4">
          <p className="hidden px-3 pb-2 text-xs font-bold uppercase tracking-widest text-gray-400 lg:block">{title}</p>
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-[#173b29] hover:bg-[#eef5ef]">
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1 [&_[id]]:scroll-mt-24">{children}</div>
    </div>
  );
}
