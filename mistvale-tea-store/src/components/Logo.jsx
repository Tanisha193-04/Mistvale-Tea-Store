
export default function Logo({ className = "" }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-3 text-[#243D30] ${className}`}
    >
      {/* Circular leaf mark */}
      <span className="grid size-[58px] shrink-0 place-items-center rounded-full border-[1.5px] border-[#294735]">
        <svg
          viewBox="0 0 32 32"
          width="29"
          height="29"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M25.5 5.5C15 5.5 7 10.5 7 19a7 7 0 0 0 7 7c8.5 0 11.5-10.5 11.5-20.5Z" />
          <path d="M5.5 27C10 20.5 15 15.5 23 10" />
        </svg>
      </span>

      {/* Brand wordmark */}
      <span className="flex flex-col justify-center leading-none">
        <span className="font-serif text-[30px] font-semibold tracking-[-0.8px] sm:text-[36px]">
          Mistvale
        </span>

        <span className="mt-[7px] text-[11px] font-medium tracking-[4px]">
          TEA CO.
        </span>
      </span>
    </span>
  );
}
