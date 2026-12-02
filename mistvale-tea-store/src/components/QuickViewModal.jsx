import Button from "./Button.jsx";
import Icon from "./Icon.jsx";

export default function QuickViewModal({ product, onClose, onAdd }) {
  if (!product) return null;
  return <div className="fixed inset-0 z-50 grid place-items-center bg-[#0b1710]/70 p-6 backdrop-blur-sm" onMouseDown={onClose}>
    <section role="dialog" aria-modal="true" aria-labelledby="quick-title" className="relative grid max-h-[calc(100vh-48px)] w-full max-w-4xl grid-cols-2 overflow-auto rounded-xl bg-[#f6f1e7] shadow-2xl max-md:grid-cols-1" onMouseDown={e => e.stopPropagation()}>
      <Button variant="text" className="absolute right-3 top-3 z-10 rounded-full bg-[#f6f1e7]" aria-label="Close quick view" onClick={onClose}><Icon name="close" /></Button>
      <img src={product.image} alt={product.name} className="h-full min-h-[360px] object-cover max-md:h-[34vh] max-md:min-h-[240px]" />
      <div className="self-center p-12 max-md:p-6"><p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4f7942]">Quick view</p><h2 id="quick-title" className="mb-4 text-4xl">{product.name}</h2><p className="text-[#676e68]">{product.description}</p><p className="my-6 border-y border-[var(--line)] py-4 font-semibold">₹{product.price}</p><Button className="w-full" disabled={product.soldOut} onClick={() => onAdd(product)}>Add to bag</Button></div>
    </section>
  </div>;
}