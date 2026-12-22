import type { ReactNode } from "react";
import { AppNavbar } from "@/components/layout/app-navbar";
import { DashboardShell } from "@/components/layout/dashboard-shell";

const links = [
  { label: "Overview", href: "#overview" },
  { label: "Orders", href: "#orders" },
  { label: "Add product", href: "#add-product" },
  { label: "My products", href: "#products" },
  { label: "Profile", href: "/profile" },
];

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppNavbar />
      <DashboardShell title="Store Manager" links={links}>{children}</DashboardShell>
    </>
  );
}
