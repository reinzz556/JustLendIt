import Link from "next/link";
import { ArrowRight, MapPin, UserRound } from "lucide-react";
import CategoryChip from "@/components/CategoryChip";

export type QuestCardData = {
  id: string;
  title: string | null;
  itemName: string;
  category: string;
  distanceKm?: number | null;
  returnDate: string | Date;
  startDate?: string | Date;
  requester?: {
    username?: string;
    displayName?: string | null;
    trustScore?: number;
    trustSample?: number;
  };
};

export default function QuestCard({ quest }: { quest: QuestCardData }) {
  const name = quest.requester?.displayName || "Anggota komunitas";
  const trust = quest.requester?.trustSample
    ? `Kepercayaan ${Math.round(quest.requester.trustScore || 0)}/100`
    : "Anggota baru";
  return (
    <Link href={`/quests/${quest.id}`} className="questcard">
      <div className="questcard-head">
        <CategoryChip category={quest.category} />
        {typeof quest.distanceKm === "number" ? (
          <span className="dist">
            <MapPin size={12} aria-hidden="true" />
            sekitar {quest.distanceKm} km
          </span>
        ) : quest.requester ? (
          <span className="dist">Quest saya</span>
        ) : null}
      </div>
      <h3>{quest.title || quest.itemName}</h3>
      <div className="meta">
        <span>{quest.itemName}</span>
        {quest.requester && (
          <span
            style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
          >
            <UserRound size={13} aria-hidden="true" />
            {name} · {trust}
          </span>
        )}
      </div>
      <div className="foot">
        <span className="mono">
          Kembali{" "}
          {new Date(quest.returnDate).toLocaleDateString("id-ID", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </span>
        <span className="link">
          Lihat Quest <ArrowRight size={14} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
