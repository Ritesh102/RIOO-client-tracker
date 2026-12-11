"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/tracker", label: "Tracker" },
  { href: "/reminders", label: "Reminders" },
  { href: "/calendar", label: "Calendar" },
];

export default function Nav() {
  const path = usePathname();
  if (path.startsWith("/c/")) return null;

  return (
    <nav className="bar">
      <Link href="/" className="brand-link">
        <img src="/rioo-logo.png" alt="RiOO" className="logo" />
      </Link>
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={path === l.href ? "active" : undefined}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
