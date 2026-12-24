"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, House, Package, Plus, UserRound } from "lucide-react";

const ITEMS = [
  { href: "/dashboard", label: "Beranda", icon: House },
  { href: "/quests", label: "Quest", icon: Compass },
  { href: "/items", label: "Barang", icon: Package },
  { href: "/profile", label: "Profil", icon: UserRound },
];

function isActive(pathname: string, href: string) {
  if (href === "/quests")
    return (
      pathname === "/quests" ||
      (pathname.startsWith("/quests/") && pathname !== "/quests/new")
    );
  if (href === "/items")
    return (
      pathname === "/items" ||
      (pathname.startsWith("/items/") && pathname !== "/items/new")
    );
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function BottomNav() {
  const pathname = usePathname() || "";
  const [home, quests, items, profile] = ITEMS;
  const renderItem = (item: (typeof ITEMS)[number]) => {
    const Icon = item.icon;
    const active = isActive(pathname, item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        className={`bnav-item${active ? " active" : ""}`}
        aria-current={active ? "page" : undefined}
      >
        <Icon size={21} aria-hidden="true" className="bnav-icon" />
        <span className="bnav-label">{item.label}</span>
      </Link>
    );
  };

  return (
    <nav className="bottomnav" aria-label="Navigasi bawah">
      {renderItem(home)}
      {renderItem(quests)}
      <Link
        href="/quests/new"
        className={`bnav-item bnav-cta${pathname === "/quests/new" ? " active" : ""}`}
        aria-current={pathname === "/quests/new" ? "page" : undefined}
      >
        <span className="bnav-cta-inner" aria-hidden="true">
          <Plus size={22} />
        </span>
        <span className="bnav-label">Buat Quest</span>
      </Link>
      {renderItem(items)}
      {renderItem(profile)}
    </nav>
  );
}
