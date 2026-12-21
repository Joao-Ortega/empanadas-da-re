interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = "h-8 w-8" }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="19" fill="#9E4735" />
      <path
        d="M8.5 23.5C8.5 16.5964 13.6487 11 20 11C26.3513 11 31.5 16.5964 31.5 23.5C31.5 24.8807 30.3807 26 29 26H11C9.61929 26 8.5 24.8807 8.5 23.5Z"
        fill="#FAF6F0"
      />
      <path
        d="M11 23.5C11 17.9772 15.0294 13.5 20 13.5C24.9706 13.5 29 17.9772 29 23.5"
        stroke="#C98A3A"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="2.2 2.4"
      />
      <path
        d="M10.5 26H29.5"
        stroke="#E8DFD3"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
