import { useState } from "react";
import Icon from "../Icon.jsx";
import Button from "../Button.jsx";
import { isValidPincode } from "../../utils/validation.js";

export default function DeliverySection() {
  const [pin, setPin] = useState("");
  const [status, setStatus] = useState("idle");
  function checkPin(event) {
    event.preventDefault();
    setStatus(isValidPincode(pin) ? "success" : "error");
  }
  return <section className="mx-auto mb-16 grid w-[min(1040px,calc(100%-24px))] overflow-hidden rounded-xl bg-[#ebe2cf] md:mb-28 md:grid-cols-[0.78fr_1.22fr]">
    <div className="relative grid min-h-44 place-items-center bg-[#1f3d2b] text-[#ebe2cf] md:min-h-[430px]"><span className="absolute font-[var(--serif)] text-[110px] opacity-[0.06] md:text-[170px]">MV</span><Icon name="leaf" size={72} /></div>
    <div className="self-center p-6 md:p-16"><p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4f7942]">From the hills to your home</p><h2 className="mb-4 text-4xl">Check delivery to your pincode</h2><p className="text-[#5e645f]">Enter your 6-digit pincode to check service availability before you shop.</p>
      <form className="mt-6" onSubmit={checkPin} noValidate><label htmlFor="pincode" className="mb-2 block text-xs font-semibold">Delivery pincode</label><div className="flex gap-2"><input id="pincode" inputMode="numeric" maxLength={6} value={pin} onChange={e=>{setPin(e.target.value.replace(/\D/g,""));setStatus("idle");}} placeholder="e.g. 400001" className={`min-h-12 min-w-0 flex-1 rounded-lg border bg-[#fffdf8] px-3 ${status==="error" ? "border-red-600" : "border-[var(--line)]"}`} /><Button type="submit">Check</Button></div><p aria-live="polite" className={`mt-2 min-h-6 text-xs ${status==="error" ? "text-red-700" : "text-[#4f7942]"}`}>{status==="error" ? "Enter a valid 6-digit pincode." : status==="success" ? "Pincode format is valid. Actual delivery availability will be confirmed at checkout." : ""}</p></form>
    </div>
  </section>;
}