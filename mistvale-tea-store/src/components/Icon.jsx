import { ShoppingBag, Search, Menu, X, ArrowRight, Leaf, Truck, ShieldCheck, Minus, Plus } from "lucide-react";

const icons = {
  bag: ShoppingBag, search: Search, menu: Menu, close: X, arrow: ArrowRight,
  leaf: Leaf, truck: Truck, shield: ShieldCheck, minus: Minus, plus: Plus,
};

export default function Icon({ name, size = 20, className = "" }) {
  const Component = icons[name] || Leaf;
  return <Component aria-hidden="true" size={size} strokeWidth={1.7} className={className} />;
}