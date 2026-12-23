"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Compass, MapPin, Plus, RefreshCw } from "lucide-react";
import QuestCard from "@/components/QuestCard";
import EmptyState from "@/components/EmptyState";
import Skeleton from "@/components/Skeleton";
import { CATEGORIES } from "@/components/CategoryChip";

type Q = {
  id: string;
  title: string;
  itemName: string;
  category: string;
  distanceKm: number;
  returnDate: string;
  requester: { username: string; displayName: string; trustScore: number; trustSample: number };
};

const RADII = [1, 3, 5, 10, 15, 25];

export default function QuestList() {
  const [qs, setQs] = useState<Q[]>([]);
  const [radius, setRadius] = useState(5);
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [needsLocation, setNeedsLocation] = useState(false);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setNeedsLocation(false);
    const params = new URLSearchParams({ radius: String(radius) });
    if (category) params.set("category", category);
    fetch(`/api/quests?${params.toString()}`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "Quest gagal dimuat.");
        if (cancelled) return;
        setQs(j.quests || []);
        if (j.needsLocation) setNeedsLocation(true);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Quest gagal dimuat.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [radius, category, reload]);

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Radar lingkungan</span>
          <h1>Quest di sekitar</h1>
          <p className="sub">Pilih radius dan kategori untuk melihat permintaan pinjam dari tetangga.</p>
        </div>
        <Link className="btn" href="/quests/new">
          <Plus size={16} aria-hidden="true" />
          Buat Quest
        </Link>
      </div>

      <div className="filter-bar">
        <div className="filter-row" role="group" aria-label="Radius pencarian">
          <span className="filter-label">Radius</span>
          {RADII.map((n) => (
            <button
              key={n}
              type="button"
              className="chipbtn mono"
              aria-pressed={radius === n}
              onClick={() => setRadius(n)}
            >
              {n} km
            </button>
          ))}
        </div>
        <div className="filter-row" role="group" aria-label="Kategori Quest">
          <span className="filter-label">Kategori</span>
          <button type="button" className="chipbtn" aria-pressed={category === ""} onClick={() => setCategory("")}>
            Semua
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              className="chipbtn"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <>
          <p className="small" role="status">
            Memuat Quest…
          </p>
          <div style={{ height: 14 }} />
          <Skeleton variant="card" count={6} />
        </>
      ) : error ? (
        <EmptyState icon={RefreshCw} title="Quest gagal dimuat" description={error}>
          <button type="button" className="btn" onClick={() => setReload((n) => n + 1)}>
            Coba lagi
          </button>
        </EmptyState>
      ) : needsLocation ? (
        <EmptyState
          icon={MapPin}
          title="Atur lokasi perkiraan dulu"
          description="Lokasi perkiraan dipakai untuk menghitung jarak Quest. Koordinatmu tetap privat dan tidak ditampilkan ke pengguna lain."
        >
          <Link className="btn" href="/profile">
            Atur lokasi di profil
          </Link>
        </EmptyState>
      ) : qs.length ? (
        <>
          <p className="small" style={{ marginBottom: 12 }}>
            <span className="mono">{qs.length}</span> Quest ditemukan dalam radius <span className="mono">{radius} km</span>.
          </p>
          <div className="quest-grid">
            {qs.map((q) => (
              <QuestCard key={q.id} quest={q} />
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          icon={Compass}
          title="Belum ada Quest di radius ini"
          description="Coba radius yang lebih luas atau kategori lain. Kamu juga bisa membuat Quest sendiri."
        >
          <Link className="btn" href="/quests/new">
            Buat Quest
          </Link>
        </EmptyState>
      )}
    </>
  );
}
