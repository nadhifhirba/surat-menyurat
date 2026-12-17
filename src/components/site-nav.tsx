"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useDocumentStore } from "@/lib/store";

export default function SiteNav() {
  const pathname = usePathname();
  const count = useDocumentStore((state) => state.documents.length);
  const [ready, setReady] = useState(false);

  useEffect(() => setReady(true), []);

  const items = [
    { href: "/", label: "Blangko" },
    { href: "/saved", label: "Arsip", badge: ready && count > 0 ? count : null },
  ];

  return (
    <nav aria-label="Navigasi utama" className="nav">
      {items.map((item) => {
        const active =
          item.href === "/" ? pathname === "/" || pathname.startsWith("/builder") : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className="nav__link"
            aria-current={active ? "page" : undefined}
          >
            {item.label}
            {item.badge ? (
              <span className="nav__count">
                {item.badge}
                <span className="sr-only"> surat</span>
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
