import { useMemo, useState } from "react";
import Button from "../Button.jsx";
import Icon from "../Icon.jsx";
import ProductCard from "../ProductCard.jsx";

const categories = ["All teas", "Black", "Green", "Herbal"];
export default function ShopSection({ products, loading = false, onQuickView, onAdd }) {
  const [category, setCategory] = useState("All teas");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const visibleProducts = useMemo(() => {
    let result = products.filter(product => (category === "All teas" || product.category === category) && `${product.name} ${product.description}`.toLowerCase().includes(search.toLowerCase()));
    if (sort === "name") result = [...result].sort((a,b) => a.name.localeCompare(b.name));
    if (sort === "price-low") result = [...result].sort((a,b) => a.price - b.price);
    if (sort === "price-high") result = [...result].sort((a,b) => b.price - a.price);
    return result;
  }, [products, category, search, sort]);
  return <section className="mx-auto w-[min(1200px,calc(100%-40px))] py-20 md:py-28" id="shop">
    <div className="mb-8 flex flex-col justify-between gap-6 md:mb-12 md:flex-row md:items-end"><div><p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4f7942]">The collection</p><h2 className="m-0 text-4xl tracking-tight md:text-6xl">Find your daily ritual</h2></div><p className="max-w-sm text-[#5b625d]">Explore the collection by tea type, then find the cup that suits your pace.</p></div>
    <div className="mb-4 flex flex-wrap items-center gap-3 border-y border-[var(--line)] px-3 py-3">
      <label className="flex min-h-11 min-w-[200px] flex-1 items-center gap-2 text-[#1f3d2b]"><span className="sr-only">Search teas</span><Icon name="search"/><input id="tea-search" className="w-full bg-transparent outline-none" type="search" placeholder="Search teas" value={search} onChange={e=>setSearch(e.target.value)} /></label>
      <div className="flex max-w-full gap-2 overflow-x-auto" aria-label="Filter teas">{categories.map(item=><Button key={item} variant="outline" className={category===item ? "!bg-[#1f3d2b] !text-[#f6f1e7]" : ""} onClick={()=>setCategory(item)}>{item}</Button>)}</div>
      <label className="flex min-h-11 items-center justify-between gap-3 border-l border-[var(--line)] pl-4 text-xs">Sort by <select className="bg-transparent font-semibold text-[#1f3d2b]" value={sort} onChange={e=>setSort(e.target.value)}><option value="featured">Featured</option><option value="name">Name</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label>
    </div>
    <p className="mb-7 text-xs text-[#6c706d]">{visibleProducts.length} tea{visibleProducts.length === 1 ? "" : "s"} found</p>
    {visibleProducts.length ? <div className="grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-6 lg:grid-cols-3">{visibleProducts.map((product, index)=><ProductCard key={product.id || index} product={product} index={index} onQuickView={onQuickView} onAdd={onAdd}/>)}</div> : <p className="rounded-xl bg-[#ebe2cf] p-8 text-center">{loading ? "Loading our tea selection..." : "No teas match your search. Try another name or category."}</p>}
  </section>;
}