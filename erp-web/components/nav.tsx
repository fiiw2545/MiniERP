"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/", label: "แดชบอร์ด" },
  { href: "/products", label: "สินค้า" },
  { href: "/suppliers", label: "ซัพพลายเออร์" },
  { href: "/purchase-orders", label: "ใบสั่งซื้อ" },
  { href: "/sales", label: "การขาย" },
  { href: "/stock", label: "สต็อก" },
  { href: "/alerts", label: "แจ้งเตือนสต็อกต่ำ" },
  { href: "/audit-logs", label: "Audit log" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {ITEMS.map((it) => {
        const active =
          it.href === "/" ? pathname === "/" : pathname.startsWith(it.href);
        return (
          <Link
            key={it.href}
            href={it.href}
            className={`rounded-md px-3 py-2 text-sm ${
              active
                ? "bg-blue-600 font-medium text-white"
                : "text-slate-300 hover:bg-slate-800"
            }`}
          >
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}
