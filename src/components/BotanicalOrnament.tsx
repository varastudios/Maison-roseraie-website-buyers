export function BotanicalVineDivider() {
  return (
    <div className="flex items-center justify-center gap-4 py-2" aria-hidden="true">
      <div className="h-px flex-1 bg-[#2C3316]/10" />
      <svg
        width="76"
        height="22"
        viewBox="0 0 76 22"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-[#6C7537] opacity-80 shrink-0"
      >
        <path
          d="M4 11C18 11 26 11 38 11C50 11 58 11 72 11"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M22 11C22 7 18 4 14 5C14 9 18 11 22 11Z"
          fill="#C5CF82"
          fillOpacity="0.45"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M54 11C54 15 58 18 62 17C62 13 58 11 54 11Z"
          fill="#C5CF82"
          fillOpacity="0.45"
          stroke="currentColor"
          strokeWidth="1"
        />
        <circle cx="38" cy="11" r="4.2" fill="#F7CFD8" stroke="#AC3B59" strokeWidth="1" />
        <circle cx="38" cy="11" r="1.4" fill="#F2C94C" />
      </svg>
      <div className="h-px flex-1 bg-[#2C3316]/10" />
    </div>
  );
}

export function BotanicalCornerSprig({ className = '' }: { className?: string }) {
  return (
    <svg
      width="92"
      height="92"
      viewBox="0 0 92 92"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    >
      <path
        d="M12 78C26 56 44 38 76 18"
        stroke="#6C7537"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeOpacity="0.45"
      />
      <path
        d="M34 52C26 48 22 40 25 34C32 35 36 44 34 52Z"
        fill="#A6B16A"
        fillOpacity="0.24"
        stroke="#6C7537"
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      <path
        d="M48 39C54 44 62 43 66 37C60 32 52 33 48 39Z"
        fill="#A6B16A"
        fillOpacity="0.24"
        stroke="#6C7537"
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      <circle cx="76" cy="18" r="5" fill="#F7CFD8" fillOpacity="0.65" stroke="#AC3B59" strokeWidth="1" strokeOpacity="0.55" />
      <circle cx="76" cy="18" r="1.8" fill="#F2C94C" fillOpacity="0.85" />
    </svg>
  );
}
