import {
  AlertTriangle,
  Ban,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  Clock,
  Eye,
  PackageOpen,
  RotateCcw,
  XCircle,
  type LucideIcon,
} from "lucide-react";

type Tone = "green" | "amber" | "coral" | "cyan" | "lime" | "muted";
type Kind = "quest" | "transaction" | "item" | "claim" | "report" | "dispute";
type Entry = { label: string; tone: Tone; icon: LucideIcon };

const T = {
  done: { tone: "green", icon: CheckCircle2 },
  wait: { tone: "amber", icon: Clock },
  active: { tone: "cyan", icon: PackageOpen },
  schedule: { tone: "cyan", icon: CalendarClock },
  returnWait: { tone: "amber", icon: RotateCcw },
  danger: { tone: "coral", icon: AlertTriangle },
  reject: { tone: "coral", icon: XCircle },
  stop: { tone: "muted", icon: Ban },
  open: { tone: "lime", icon: CheckCircle2 },
  warn: { tone: "amber", icon: CircleAlert },
  review: { tone: "cyan", icon: Eye },
} satisfies Record<string, { tone: Tone; icon: LucideIcon }>;

const MAPS: Record<Kind, Record<string, Entry>> = {
  quest: {
    OPEN: { label: "Terbuka", ...T.open },
    CLAIMED: { label: "Ada tawaran", ...T.wait },
    AWAITING_APPROVAL: { label: "Menunggu persetujuan", ...T.wait },
    ACCEPTED: { label: "Diterima", ...T.schedule },
    MEETING_SCHEDULED: { label: "Jadwal serah terima", ...T.schedule },
    IN_PROGRESS: { label: "Berjalan", ...T.active },
    BORROWED: { label: "Dipinjam", ...T.active },
    RETURN_PENDING: { label: "Menunggu pengembalian", ...T.returnWait },
    RETURN_REQUESTED: { label: "Pengembalian diajukan", ...T.returnWait },
    COMPLETED: { label: "Selesai", ...T.done },
    REJECTED: { label: "Ditolak", ...T.reject },
    CANCELLED: { label: "Dibatalkan", ...T.stop },
    EXPIRED: { label: "Kedaluwarsa", ...T.stop },
    DISPUTED: { label: "Permasalahan", ...T.danger },
  },
  transaction: {
    ACCEPTED: { label: "Menunggu serah terima", ...T.schedule },
    MEETING_SCHEDULED: { label: "Jadwal serah terima", ...T.schedule },
    BORROWED: { label: "Dipinjam", ...T.active },
    RETURN_REQUESTED: { label: "Pengembalian diajukan", ...T.returnWait },
    COMPLETED: { label: "Selesai", ...T.done },
    DISPUTED: { label: "Permasalahan", ...T.danger },
    CANCELLED: { label: "Dibatalkan", ...T.stop },
  },
  item: {
    AVAILABLE: { label: "Tersedia", ...T.open },
    RESERVED: { label: "Dipesan", ...T.warn },
    BORROWED: { label: "Dipinjam", ...T.active },
    UNAVAILABLE: { label: "Tidak tersedia", ...T.warn },
    ARCHIVED: { label: "Diarsipkan", ...T.stop },
  },
  claim: {
    PENDING: { label: "Menunggu jawaban", ...T.wait },
    APPROVED: { label: "Diterima", ...T.done },
    REJECTED: { label: "Ditolak", ...T.reject },
    RELEASED: { label: "Dilepas", ...T.stop },
  },
  report: {
    OPEN: { label: "Terbuka", ...T.danger },
    REVIEWING: { label: "Ditinjau", ...T.review },
    RESOLVED: { label: "Selesai", ...T.done },
    DISMISSED: { label: "Ditutup", ...T.stop },
  },
  dispute: {
    OPEN: { label: "Terbuka", ...T.danger },
    RESOLVED: { label: "Selesai", ...T.done },
  },
};

export default function StatusBadge({
  status,
  kind = "quest",
}: {
  status: string;
  kind?: Kind;
}) {
  const entry: Entry = MAPS[kind]?.[status] ?? {
    label: status.replaceAll("_", " ").toLowerCase(),
    ...T.stop,
  };
  const Icon = entry.icon;
  return (
    <span className={`badge badge-${entry.tone}`}>
      <Icon size={13} aria-hidden="true" />
      {entry.label}
    </span>
  );
}
