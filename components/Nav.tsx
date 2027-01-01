"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/insight", label: "Insights" },
  { href: "/scout", label: "Scout" },
  { href: "/predict", label: "Predict" },
  { href: "/report", label: "Report" },
  { href: "/summary", label: "Summary" },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <nav
      className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-10 py-4"
      style={{
        background: "rgba(4,8,17,0.85)",
        backdropFilter: "blur(16px)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <Link href="/" className="flex items-center gap-2 group">
        <div
          className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
          style={{
            background: "linear-gradient(135deg, var(--accent), var(--accent3))",
            color: "var(--background)",
          }}
        >
          C
        </div>
        <span className="font-semibold text-sm tracking-tight">CombineIQ</span>
      </Link>

      <div className="flex items-center gap-6">
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`nav-link ${pathname === href ? "active" : ""}`}
            style={{
              color: pathname === href ? "var(--foreground)" : "var(--muted)",
            }}
          >
            {label}
          </Link>
        ))}
      </div>

      <div
        className="hidden md:flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full"
        style={{
          background: "color-mix(in srgb, var(--accent) 12%, transparent)",
          border: "1px solid color-mix(in srgb, var(--accent) 25%, transparent)",
          color: "var(--accent)",
        }}
      >
        <span
          className="w-1.5 h-1.5 rounded-full"
          style={{ background: "var(--accent)" }}
        />
        BDB 2027
      </div>
    </nav>
  );
}
