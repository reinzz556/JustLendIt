import Link from "next/link";
import { ArrowRight } from "lucide-react";
import StatusBadge from "@/components/StatusBadge";

export type TransactionRowData = {
  id: string;
  title: string;
  itemName: string;
  roleLabel?: string;
  expectedReturnDate: Date;
  status: string;
};

export default function TransactionRow({ tx }: { tx: TransactionRowData }) {
  return (
    <Link className="tx-row" href={`/transactions/${tx.id}`}>
      <div className="tx-main">
        <h3>{tx.title}</h3>
        <div className="tx-meta">
          <span>{tx.itemName}</span>
          {tx.roleLabel && <span>{tx.roleLabel}</span>}
          <span className="mono">
            Kembali {tx.expectedReturnDate.toLocaleDateString("id-ID")}
          </span>
        </div>
      </div>
      <div className="tx-side">
        <StatusBadge status={tx.status} kind="transaction" />
        <ArrowRight size={16} aria-hidden="true" />
      </div>
    </Link>
  );
}
