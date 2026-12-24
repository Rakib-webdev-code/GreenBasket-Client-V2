import type { ReactNode } from "react";
import { AppNavbar } from "@/components/layout/app-navbar";
import { DashboardShell } from "@/components/layout/dashboard-shell";

const links = [
  { label: "Overview", href: "#overview" },
  { label: "Order analytics", href: "#analytics" },
  { label: "Transactions", href: "#transactions" },
  { label: "Coupons", href: "#coupons" },
  { label: "Stores", href: "#stores" },
  { label: "Managers", href: "#managers" },
  { label: "Profile", href: "/profile" },
];

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppNavbar />
      <DashboardShell title="Admin" links={links}>{children}</DashboardShell>
    </>
  );
}
