import type { ReactNode } from "react";
import { AppNavbar } from "@/components/layout/app-navbar";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <AppNavbar />
      {children}
    </>
  );
}
