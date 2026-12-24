"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState, type ReactNode } from "react";

export type DashboardLink = { label: string; href: string };

const grid = "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z";
const icons: Record<string, string> = {
  "#overview": grid,
  "/customer": grid,
  "#analytics": "M4 20V10M10 20V4M16 20v-7M22 20H2",
  "#transactions": "M3 6h18v12H3zM3 10h18",
  "#coupons": "M3 8a2 2 0 002-2h14a2 2 0 002 2v8a2 2 0 00-2 2H5a2 2 0 00-2-2zM9 15l6-6",
  "#stores": "M3 10l2-6h14l2 6M5 10v10h14V10M10 20v-5h4v5",
  "#managers": "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21a7 7 0 0114 0M17 4a4 4 0 010 7M22 21a7 7 0 00-4-6",
  "#orders": "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  "/customer#orders": "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6",
  "#add-product": "M12 5v14M5 12h14",
  "#products": "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
  "/wishlist": "M12 20s-8-5-8-11a4.5 4.5 0 018-3 4.5 4.5 0 018 3c0 6-8 11-8 11z",
  "/cart": "M3 4h2l2 12h11l2-8H6M9 20h.01M17 20h.01",
  "/products": "M6 8h12l1 13H5zM9 8a3 3 0 016 0",
  "/profile": "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
};

export function DashboardShell({ title, links, children }: { title: string; links: DashboardLink[]; children: ReactNode }) {
  const pathname = usePathname();
  const [section, setSection] = useState(links[0]?.href ?? "");

  // Highlight the section currently at the top of the screen.
  useEffect(() => {
    const update = () => {
      let current = links[0]?.href ?? "";
      let best = -Infinity;
      for (const link of links) {
        if (!link.href.startsWith("#")) continue;
        const element = document.getElementById(link.href.slice(1));
        const top = element?.getBoundingClientRect().top;
        if (top !== undefined && top <= 160 && top > best) {
          best = top;
          current = link.href;
        }
      }
      setSection(current);
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [links]);

  return (
    <div className="flex w-full flex-col lg:flex-row">
      <aside className="border-b border-gray-200 bg-white lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <nav aria-label={`${title} menu`} className="flex gap-1 overflow-x-auto p-3 lg:sticky lg:top-24 lg:flex-col lg:p-4">
          <p className="hidden px-3 pb-2 text-xs font-bold uppercase tracking-widest text-gray-400 lg:block">{title}</p>
          {links.map((link, index) => {
            const active = link.href.startsWith("#") ? section === link.href : pathname === link.href;
            // A divider where in-page sections give way to separate pages.
            const startsPages = index > 0 && link.href.startsWith("/") && links[index - 1].href.includes("#");
            return (
              <Fragment key={link.href}>
                {startsPages && <span aria-hidden="true" className="hidden border-t border-gray-100 lg:my-2 lg:block" />}
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => link.href.startsWith("#") && setSection(link.href)}
                  className={`group flex items-center gap-3 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm font-semibold transition ${active ? "bg-[#1f5c3d] text-white shadow-md" : "text-[#173b29] hover:bg-[#eef5ef]"}`}
                >
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${active ? "bg-white/15" : "bg-[#eef5ef] text-[#1f5c3d] group-hover:bg-white"}`}>
                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={icons[link.href] ?? grid} />
                    </svg>
                  </span>
                  {link.label}
                </Link>
              </Fragment>
            );
          })}
        </nav>
      </aside>
      <div className="min-w-0 flex-1 [&_[id]]:scroll-mt-24">{children}</div>
    </div>
  );
}
