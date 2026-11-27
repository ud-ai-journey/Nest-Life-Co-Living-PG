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
