interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = 'w-7 h-7' }: BrandLogoProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="32"
        height="32"
        rx="8"
        className="fill-emerald-700 dark:fill-emerald-600"
      />
      <path
        d="M18 7.5C13.5 7.5 10 11 10 15.4C10 21.1 18 28.5 18 28.5C18 28.5 26 21.1 26 15.4C26 11 22.5 7.5 18 7.5Z"
        className="fill-white/95"
      />
      <path
        d="M18 11.4C15.5 13.1 14.3 15.2 14.3 17.5C14.3 19.2 15.8 20.5 18 20.5C20.2 20.5 21.7 19.2 21.7 17.5C21.7 15.2 20.5 13.1 18 11.4Z"
        className="fill-emerald-700 dark:fill-emerald-800"
      />
      <path
        d="M18 13.5V20.5"
        stroke="white"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
