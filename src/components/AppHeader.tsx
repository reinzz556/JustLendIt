import Link from "next/link";
import {
  Bell,
  ClipboardList,
  Compass,
  House,
  MessageCircle,
  Package,
  Shield,
  UserRound,
} from "lucide-react";
import LogoutButton from "@/app/logout-button";
import BottomNav from "@/components/BottomNav";

type ActiveKey =
  | "dashboard"
  | "quests"
  | "items"
  | "transactions"
  | "chat"
  | "notifications"
  | "profile"
  | "admin";

const NAV: {
  key: ActiveKey;
  href: string;
  label: string;
  icon: typeof House;
}[] = [
  { key: "dashboard", href: "/dashboard", label: "Beranda", icon: House },
  { key: "quests", href: "/quests", label: "Quest", icon: Compass },
  { key: "items", href: "/items", label: "Barang", icon: Package },
  {
    key: "transactions",
    href: "/transactions",
    label: "Transaksi",
    icon: ClipboardList,
  },
  { key: "chat", href: "/chat", label: "Chat", icon: MessageCircle },
  { key: "profile", href: "/profile", label: "Profil", icon: UserRound },
];

export default function AppHeader({
  active,
  role,
}: {
  active?: ActiveKey;
  role?: string;
}) {
  return (
    <>
      <header className="appheader">
        <div className="header-inner">
          <Link
            className="brand"
            href="/dashboard"
            aria-label="Just Lend It — Beranda"
          >
            <span className="brandmark" aria-hidden="true">
              <img src="/brand/logo.png" alt="" />
            </span>
            Just Lend It
          </Link>
          <nav className="nav" aria-label="Navigasi utama">
            {NAV.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.key;
              return (
                <Link
                  key={item.key}
                  href={item.href}
                  className={`nav-link${isActive ? " active" : ""}`}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon size={16} aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
            {role === "ADMIN" && (
              <Link
                href="/admin"
                className={`nav-link${active === "admin" ? " active" : ""}`}
                aria-current={active === "admin" ? "page" : undefined}
              >
                <Shield size={16} aria-hidden="true" />
                Admin
              </Link>
            )}
          </nav>
          <div className="header-actions">
            <Link
              href="/notifications"
              className={`iconbtn${active === "notifications" ? " active" : ""}`}
              aria-label="Notifikasi"
              aria-current={active === "notifications" ? "page" : undefined}
              title="Notifikasi"
            >
              <Bell size={19} aria-hidden="true" />
            </Link>
            <Link
              href="/transactions"
              className={`iconbtn${active === "transactions" ? " active" : ""}`}
              aria-label="Transaksi"
              aria-current={active === "transactions" ? "page" : undefined}
              title="Transaksi"
            >
              <ClipboardList size={19} aria-hidden="true" />
            </Link>
            <Link
              href="/chat"
              className={`iconbtn${active === "chat" ? " active" : ""}`}
              aria-label="Chat"
              aria-current={active === "chat" ? "page" : undefined}
              title="Chat"
            >
              <MessageCircle size={19} aria-hidden="true" />
            </Link>
            {role === "ADMIN" && (
              <Link
                href="/admin"
                className={`iconbtn${active === "admin" ? " active" : ""}`}
                aria-label="Admin"
                title="Admin"
              >
                <Shield size={19} aria-hidden="true" />
              </Link>
            )}
            <LogoutButton />
          </div>
        </div>
      </header>
      <BottomNav />
    </>
  );
}
