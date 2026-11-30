"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Library, Layers, FilePlus2, Waypoints } from "lucide-react";

const LINKS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tools", label: "Explore tools", icon: Library },
  { href: "/overlaps", label: "Overlapping tools", icon: Layers },
  { href: "/submit", label: "Submit a tool", icon: FilePlus2 },
  { href: "/planner", label: "Plan a workflow", icon: Waypoints },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible lg:px-4">
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-[14.5px] transition-colors ${
              active ? "bg-white/12 font-semibold text-white" : "text-[#c3cce6] hover:bg-white/6 hover:text-white"
            }`}
          >
            <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
