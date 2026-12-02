import { useState } from "react";
import Button from "../Button.jsx";
import { isValidEmail } from "../../utils/validation.js";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  function subscribe(event) { event.preventDefault(); setStatus(isValidEmail(email) ? "success" : "error"); }
  return <section className="grid gap-8 bg-[#1f3d2b] px-5 py-16 text-[#f6f1e7] md:grid-cols-2 md:items-end md:gap-24 md:px-[max(24px,calc((100%-1200px)/2))] md:py-[72px]"><div><p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ebe2cf]">Letters from Mistvale</p><h2 className="mb-3 text-4xl md:text-5xl">Tea notes, sent slowly.</h2><p className="text-[#f6f1e7]/70">Join for occasional notes from the garden and updates from the collection.</p></div><form onSubmit={subscribe} noValidate><label htmlFor="email" className="mb-2 block text-xs font-semibold">Email address</label><div className="flex gap-2 max-sm:flex-col"><input id="email" type="email" placeholder="you@example.com" value={email} onChange={e=>{setEmail(e.target.value);setStatus("idle");}} className={`min-h-12 min-w-0 flex-1 rounded-lg border bg-transparent px-3 placeholder:text-white/50 ${status==="error" ? "border-red-300" : "border-white/25"}`} /><Button variant="cream" type="submit">Join us</Button></div><p aria-live="polite" className={`mt-2 min-h-6 text-xs ${status==="error" ? "text-red-200" : "text-[#ebe2cf]"}`}>{status==="error" ? "Enter a valid email address." : status==="success" ? "Thanks! The form is validated locally; connect a backend to save subscribers." : ""}</p></form></section>;
}