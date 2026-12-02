import Logo from "./Logo.jsx";

export default function Footer() {
  return <footer className="bg-[#14291d] px-5 pb-6 pt-14 text-[#f6f1e7] md:px-[max(24px,calc((100%-1200px)/2))]"><div className="flex min-h-40 flex-col justify-between gap-10 md:flex-row"><div><Logo/><p className="mt-5 text-sm text-white/60">Hill-grown tea, honestly made.</p></div><div className="max-w-xs text-xs"><b className="uppercase tracking-widest">Company & contact</b><p className="mt-3 text-white/60">Add the approved company and contact details before final submission.</p></div></div><div className="flex justify-between border-t border-white/15 pt-6 text-[11px] text-white/55"><span>© Mistvale Tea Co.</span><span>India</span></div></footer>;
}