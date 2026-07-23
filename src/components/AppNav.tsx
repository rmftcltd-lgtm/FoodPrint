"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/app", label: "Foodprint", exact: true },
  { href: "/app/log", label: "Log" },
  { href: "/app/scan", label: "Scan" },
  { href: "/app/recipe", label: "Recipe" },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className="app-nav" aria-label="App">
      {links.map((link) => {
        const active = link.exact
          ? pathname === link.href
          : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={active ? "app-nav__link is-active" : "app-nav__link"}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
