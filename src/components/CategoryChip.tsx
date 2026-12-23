import {
  BookOpen,
  Car,
  Cpu,
  Dumbbell,
  GraduationCap,
  Home,
  Package,
  Tent,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export const CATEGORIES = [
  "Elektronik",
  "Peralatan Rumah",
  "Peralatan Sekolah",
  "Peralatan Kerja",
  "Peralatan Olahraga",
  "Kendaraan dan Aksesori",
  "Peralatan Outdoor",
  "Buku",
  "Lainnya",
];

const ICONS: Record<string, LucideIcon> = {
  Elektronik: Cpu,
  "Peralatan Rumah": Home,
  "Peralatan Sekolah": GraduationCap,
  "Peralatan Kerja": Wrench,
  "Peralatan Olahraga": Dumbbell,
  "Kendaraan dan Aksesori": Car,
  "Peralatan Outdoor": Tent,
  Buku: BookOpen,
  Lainnya: Package,
};

export default function CategoryChip({ category }: { category: string }) {
  const Icon = ICONS[category] ?? Package;
  return (
    <span className="cat-chip">
      <Icon size={12} aria-hidden="true" />
      {category}
    </span>
  );
}
