interface NestLifeLogoProps {
  className?: string;
}

export function NestLifeLogo({ className = 'w-9 h-9' }: NestLifeLogoProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="30" fill="#FFFFFF" stroke="#0B3B8C" strokeWidth="3" />
      <path
        d="M15 26.5L32 13L49 26.5"
        stroke="#009CE5"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="20.5" y="26.5" width="9.5" height="9.5" rx="2" fill="#009CE5" />
      <rect x="34" y="26.5" width="9.5" height="9.5" rx="2" fill="#009CE5" />
      <rect x="20.5" y="39" width="9.5" height="9.5" rx="2" fill="#009CE5" />
      <rect x="34" y="39" width="9.5" height="9.5" rx="2" fill="#009CE5" />
      <circle cx="32" cy="23.5" r="3.2" fill="#D91E18" />
      <path
        d="M19 28.5C25.5 31 29.8 36.8 32 47.5C34.2 36.8 38.5 31 45 28.5C39 29.8 34.5 32 32 35.5C29.5 32 25 29.8 19 28.5Z"
        fill="#6EB425"
      />
      <path
        d="M21 29.5C24.5 31 27.5 33 29.2 35"
        stroke="#D91E18"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M43 29.5C39.5 31 36.5 33 34.8 35"
        stroke="#D91E18"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Highlighted logo: the mark on a white "app icon" tile with a soft shadow
 * and a faint brand glow, so it stands out on the grey macOS canvas.
 */
export function NestLifeLogoBadge({ size = 52 }: { size?: number }) {
  return (
    <span
      className="relative inline-flex items-center justify-center shrink-0 rounded-[24%] bg-white ring-1 ring-black/[0.06] dark:ring-white/15 shadow-[0_1px_2px_rgba(0,0,0,0.08),0_6px_18px_-4px_rgba(47,125,30,0.35)]"
      style={{ width: size, height: size }}
    >
      <NestLifeLogo className="w-[86%] h-[86%]" />
    </span>
  );
}
