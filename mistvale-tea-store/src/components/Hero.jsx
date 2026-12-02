
export default function Hero() {
  return (
    <section
      id="top"
      className="relative flex min-h-[calc(100vh-118px)] w-full items-center overflow-hidden bg-[#14291d] text-[#f6f1e7] max-md:min-h-[650px]"
    >
      <img
        src="https://images.unsplash.com/photo-1644146274160-0c55a091a614?auto=format&fit=crop&w=2000&q=90"
        alt="Tea cup and tea leaves on a wooden table"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-[#0b1d13]/80 via-[#102318]/45 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a1810]/35 via-transparent to-transparent" />

      <div className="relative z-10 w-full px-9 py-16 max-md:px-5 max-md:py-14">
        <p className="mb-7 text-[15px] font-semibold uppercase tracking-[0.16em] max-md:mb-5 max-md:text-xs">
          Mistvale Tea Co.
        </p>

        <h1 className="mb-7 max-w-[950px] font-[var(--serif)] text-[clamp(68px,6.1vw,120px)] font-medium leading-[0.98] tracking-[-0.055em] max-md:text-[clamp(46px,10vw,68px)]">
          Hill-grown tea,
          <br />
          <em className="font-normal">honestly made.</em>
        </h1>

        <p className="mb-10 max-w-[800px] text-[clamp(18px,1.5vw,28px)] leading-[1.65] text-[#f6f1e7]/90 max-md:mb-7 max-md:text-base">
          A quieter cup, shaped by the hills and made for unhurried
          everyday rituals.
        </p>

        {/* Shop button */}
        <a
          href="#shop"
          className="mt-2 inline-flex min-h-[76px] w-[340px] max-w-full items-center justify-between gap-6 rounded-xl bg-[#f6f1e7] px-9 py-5 text-[22px] font-semibold text-[#1f3d2b] no-underline transition-colors hover:bg-white max-md:min-h-[60px] max-md:w-[280px] max-md:px-6 max-md:text-base"
        >
          <span className="block text-[#1f3d2b]">
            Shop the teas
          </span>

          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#1f3d2b"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6 shrink-0"
          >
            <path d="M5 12h14" />
            <path d="m13 6 6 6-6 6" />
          </svg>
        </a>
      </div>

      <p className="absolute bottom-4 right-6 z-10 text-xs text-white/80 max-md:right-3 max-md:text-[9px]">
        Photo: Annie Spratt / Unsplash
      </p>
    </section>
  );
}
