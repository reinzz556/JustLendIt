"use client";

import { LogOut } from "lucide-react";

export default function LogoutButton() {
  return (
    <button
      type="button"
      className="iconbtn"
      aria-label="Keluar"
      title="Keluar"
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        location.href = "/login";
      }}
    >
      <LogOut size={19} aria-hidden="true" />
    </button>
  );
}
