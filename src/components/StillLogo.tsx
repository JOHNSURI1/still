import React from 'react';

interface StillLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

/**
 * Original minimalist botanical emblem and wordmark for Still.
 */
export const StillLogo: React.FC<StillLogoProps> = ({
  size = 28,
  showWordmark = true,
  className = '',
}) => (
  <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="40" height="40" rx="12" fill="#244333" stroke="#829B82" strokeOpacity="0.35" strokeWidth="1" />
      <path
        d="M20 9C14.8 14.4 12 20.1 12 24.5C12 28.9 15.6 32.5 20 32.5C24.4 32.5 28 28.9 28 24.5C28 20.1 25.2 14.4 20 9Z"
        fill="#10271D"
        stroke="#DCE8D9"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M20 14.5V29.5M20 21.8C17.8 20.3 16.3 18.8 15.4 17.5M20 24.8C22.2 23.3 23.7 21.8 24.6 20.5"
        stroke="#F5F2E9"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
    {showWordmark && (
      <span className="font-light tracking-[0.18em] text-ivory text-lg">
        Still
      </span>
    )}
  </div>
);
