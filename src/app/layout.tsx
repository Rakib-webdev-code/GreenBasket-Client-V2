import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/providers/app-providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "GreenBasket | Freshness Every Day",
    template: "%s | GreenBasket",
  },
  description:
    "Shop fresh fruits, vegetables, dairy, meat, fish and everyday grocery essentials at GreenBasket. Fresh groceries delivered to your doorstep.",
  keywords: [
    "GreenBasket",
    "online grocery",
    "fresh vegetables",
    "fresh fruits",
    "grocery delivery Bangladesh",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body><AppProviders>{children}</AppProviders></body>
    </html>
  );
}
