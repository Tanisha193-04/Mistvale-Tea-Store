import Button from "./Button.jsx";
import Icon from "./Icon.jsx";

export default function ProductCard({ product, index, onQuickView, onAdd }) {
  const stock = Number(product.stock ?? 0);
  const soldOut = stock <= 0;

  const displayBadge =
    typeof index === "number"
      ? String(index + 1).padStart(2, "0")
      : String(product.id || "").length <= 3
        ? String(product.id).padStart(2, "0")
        : "•";

  return (
    <article className="min-w-0">
      <div className="group relative aspect-square overflow-hidden rounded-xl bg-[#ebe2cf]">
        <img
          src={product.image}
          alt={product.name}
          className="size-full object-cover transition duration-500 group-hover:scale-[1.025]"
        />

        <span className="absolute left-4 top-4 grid size-8 place-items-center rounded-full bg-[#f6f1e7]/90 font-[var(--serif)] text-xs text-[#1f3d2b]">
          {displayBadge}
        </span>

        {soldOut ? (
          <span className="absolute right-4 top-4 rounded-full bg-[#1f3d2b] px-3 py-1.5 text-[10px] uppercase tracking-wider text-[#f6f1e7]">
            Sold out
          </span>
        ) : (
          stock <= 5 && (
            <span className="absolute right-4 top-4 rounded-full bg-[#f6f1e7]/95 px-3 py-1.5 text-[10px] uppercase tracking-wider text-[#1f3d2b]">
              Only {stock} left
            </span>
          )
        )}

        <Button
          variant="cream"
          className="absolute bottom-4 left-4 right-4 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100 max-md:translate-y-0 max-md:opacity-100"
          onClick={() => onQuickView(product)}
        >
          Quick view
        </Button>
      </div>

      <div className="flex items-start justify-between gap-3 px-1 pt-5 max-sm:flex-col">
        <div>
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4f7942]">
            Hill-grown tea · {product.category}
          </p>

          <h3 className="mb-2 text-2xl">{product.name}</h3>

          <p className="text-xs text-[#70746f]">
            {product.description}
          </p>

          <p className="mt-2 font-semibold">₹{product.price}</p>

          {!soldOut && (
            <p className="mt-1 text-xs text-[#70746f]">
              {stock} {stock === 1 ? "item" : "items"} in stock
            </p>
          )}
        </div>

        <Button
          variant="text"
          disabled={soldOut}
          className="shrink-0 whitespace-nowrap"
          onClick={() => onAdd(product)}
        >
          {soldOut ? (
            "Sold out"
          ) : (
            <>
              Add to bag <Icon name="arrow" size={18} />
            </>
          )}
        </Button>
      </div>
    </article>
  );
}