import Link from "next/link";
import { ArrowRight, ImageOff } from "lucide-react";
import CategoryChip from "@/components/CategoryChip";
import StatusBadge from "@/components/StatusBadge";

export type ItemCardData = {
  id: string;
  name: string;
  category: string;
  condition: string;
  status: string;
  imageId?: string | null;
};

export default function ItemCard({ item }: { item: ItemCardData }) {
  return (
    <Link href={`/items/${item.id}`} className="itemcard">
      <div className="item-media">
        {item.imageId ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/api/item-images/${item.imageId}`}
            alt={item.name}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <ImageOff size={28} aria-hidden="true" />
        )}
      </div>
      <div className="item-body">
        <div className="questcard-head">
          <CategoryChip category={item.category} />
          <StatusBadge status={item.status} kind="item" />
        </div>
        <h3>{item.name}</h3>
        <p className="small">{item.condition}</p>
        <div className="item-foot">
          <span>Kelola barang</span>
          <span className="link" aria-hidden="true">
            <ArrowRight size={14} />
          </span>
        </div>
      </div>
    </Link>
  );
}
