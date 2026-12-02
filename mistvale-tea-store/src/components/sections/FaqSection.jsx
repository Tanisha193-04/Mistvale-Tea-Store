import { useState } from "react";
import Icon from "../Icon.jsx";
const faqs = [
  {question:"How should I store my tea?", answer:"Keep tea in an airtight container away from moisture, heat, and direct sunlight."},
  {question:"How do I choose a tea?", answer:"Start with the tea type and flavour profile you enjoy; product details can be expanded as the catalogue is finalized."},
  {question:"When will my order arrive?", answer:"Delivery estimates should be confirmed at checkout once shipping rules are configured."}
];
export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);
  return <section id="faq" className="mx-auto grid w-[min(1200px,calc(100%-40px))] gap-8 border-t border-[var(--line)] py-20 md:grid-cols-[0.8fr_1.2fr] md:gap-24"><div><p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4f7942]">A little more clarity</p><h2 className="mb-4 text-4xl md:text-5xl">Frequently asked questions</h2><p className="text-[#68706a]">Useful details, kept simple.</p></div><div>{faqs.map((faq,index)=><div key={faq.question} className="border-b border-[var(--line)] first:border-t"><button className="flex min-h-[72px] w-full items-center justify-between gap-4 text-left font-[var(--serif)] text-xl text-[#1f3d2b]" onClick={()=>setOpenIndex(openIndex===index ? -1 : index)} aria-expanded={openIndex===index}>{faq.question}<Icon name={openIndex===index ? "minus" : "plus"}/></button>{openIndex===index && <p className="pb-5 text-sm text-[#626a64]">{faq.answer}</p>}</div>)}</div></section>;
}