export default function Button({ children, variant = "primary", className = "", ...props }) {
  const variants = {
    primary: "bg-[#1f3d2b] text-[#f6f1e7] hover:bg-[#2c513a]",
    outline: "border border-[rgba(31,61,43,0.25)] bg-transparent text-[#1f3d2b] hover:bg-[#1f3d2b] hover:text-[#f6f1e7]",
    text: "bg-transparent text-inherit hover:bg-black/5",
    cream: "bg-[#f6f1e7] text-[#1f3d2b] hover:-translate-y-0.5",
  };
  return <button className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-transparent px-4 py-2.5 font-semibold transition disabled:cursor-not-allowed disabled:opacity-45 ${variants[variant] || variants.primary} ${className}`} {...props}>{children}</button>;
}