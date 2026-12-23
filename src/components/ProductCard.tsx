import { Heart } from "lucide-react";
import { categoryInfo } from "../data/categories";
import type { Product } from "../types";
import { Link } from "react-router";

interface ProductCardProps {
  product: Product;
  saved: boolean;
  onToggle: () => void;
}

export default function ProductCard({
  product,
  saved,
  onToggle,
}: ProductCardProps) {
  const { icon: Icon, tint } =
    categoryInfo[product.category as keyof typeof categoryInfo] ??
    categoryInfo.Other;

  return (
    <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white hover:shadow-lg">
      {product.image ? (
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          className="aspect-[4/3] w-full object-cover"
        />
      ) : (
        <div className={`grid aspect-[4/3] place-items-center ${tint}`}>
          <Icon size={56} strokeWidth={1.25} aria-hidden="true" />
        </div>
      )}
      <button
        onClick={onToggle}
        aria-pressed={saved}
        aria-label={`Save ${product.title}`}
        className="absolute right-2 top-2 rounded-full bg-white p-2 shadow"
      >
        <Heart
          size={18}
          className={saved ? "fill-rose-600 text-rose-600" : "text-slate-600"}
        />
      </button>
      <div className="p-3 sm:p-4">
        <p className="text-lg font-extrabold sm:text-xl">
          ₹{product.price.toLocaleString("en-IN")}
        </p>
                <h3 className="line-clamp-2 min-h-10 text-sm font-medium">
          <Link to={`/ads/${product.id}`} className="after:absolute after:inset-0">
            {product.title}
          </Link>
        </h3>
        <p className="mt-2 text-xs text-slate-500">{product.area}</p>
      </div>
    </article>
  );
}