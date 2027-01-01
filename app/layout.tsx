import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "CombineIQ — NFL Draft Analytics",
  description:
    "Interactive analytics platform for the 2027 NFL Big Data Bowl. Explore how Combine measurements predict field performance.",
  keywords: ["NFL", "Combine", "draft analytics", "big data bowl", "football"],
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "CombineIQ — NFL Draft Analytics",
    description: "A receiver's tracked 40 predicts NFL game speed (r = 0.54). Interactive BDB 2027 analytics platform.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen flex flex-col">
        <Nav />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-[var(--border)] py-6 px-8 flex items-center justify-between text-xs text-[var(--muted)]">
          <span>CombineIQ · NFL Big Data Bowl 2027</span>
          <span>Research findings from classes 2023–2025</span>
        </footer>
      </body>
    </html>
  );
}
