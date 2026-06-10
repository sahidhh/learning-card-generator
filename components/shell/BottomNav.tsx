"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Home", icon: <path d="M4 11.5 12 4l8 7.5M6 10v10h12V10" /> },
  { href: "/cards", label: "Cards", icon: <><rect x="4" y="6" width="13" height="15" rx="3" /><path d="M8.5 3.5H17a3 3 0 0 1 3 3V17" /></> },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="bottom-nav">
      {TABS.map((t) => {
        const active = t.href === "/" ? pathname === "/" : pathname.startsWith(t.href);
        return (
          <Link key={t.href} href={t.href} className={active ? "active" : ""}>
            <svg viewBox="0 0 24 24">{t.icon}</svg>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
