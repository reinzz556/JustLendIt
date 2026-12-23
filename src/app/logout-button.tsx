"use client";

import { useState } from "react";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (!res.ok) throw new Error(`logout failed: ${res.status}`);
      window.location.assign("/login");
    } catch {
      setBusy(false);
      window.alert("Gagal keluar. Periksa koneksi lalu coba lagi.");
    }
  }

  return (
    <button
      type="button"
      className="iconbtn"
      aria-label="Keluar"
      title="Keluar"
      disabled={busy}
      onClick={handleLogout}
    >
      <LogOut size={19} aria-hidden="true" />
    </button>
  );
}
