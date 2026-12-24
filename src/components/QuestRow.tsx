import Link from "next/link";
import { ArrowRight } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";

export type QuestRowData = {
  id: string;
  title: string | null;
  itemName: string;
  category: string;
  status: string;
  returnDate: Date;
  claim?: { status: string; item: { name: string } } | null;
};

export default function QuestRow({ quest }: { quest: QuestRowData }) {
  return (
    <Link className="tx-row" href={`/quests/${quest.id}`}>
      <div className="tx-main">
        <h3>{quest.title || quest.itemName}</h3>
        <div className="tx-meta">
          <span>{quest.itemName}</span>
          {quest.claim && <span>Tawaran: {quest.claim.item.name}</span>}
          <span className="mono">
            Kembali{" "}
            {quest.returnDate.toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
      </div>
      <div className="tx-side">
        {quest.claim?.status === "PENDING" && (
          <span className="badge badge-amber">Perlu ditinjau</span>
        )}
        <StatusBadge status={quest.status} kind="quest" />
        <ArrowRight size={16} aria-hidden="true" />
      </div>
    </Link>
  );
}
