import React from 'react';

export function BrandLogoIcon({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2"
        y="2"
        width="24"
        height="24"
        rx="6"
        fill="#0c0c10"
        stroke="#00e5ff"
        strokeOpacity="0.45"
        strokeWidth="1.5"
      />
      <path
        d="M9 19V9L19 19V9"
        stroke="#00e5ff"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="9" r="1.4" fill="#f9fafb" />
      <circle cx="19" cy="19" r="1.4" fill="#f9fafb" />
    </svg>
  );
}

export function OptimizerAppIcon({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="12"
        fill="#080a0f"
        stroke="#1e1e26"
        strokeWidth="1.5"
      />
      <rect
        x="3"
        y="3"
        width="42"
        height="42"
        rx="11"
        stroke="url(#opt-glow)"
        strokeWidth="1"
        strokeOpacity="0.6"
      />
      <path
        d="M12 26H17.5L21 16L26 32L29.5 22H36"
        stroke="#00e5ff"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="26" r="2" fill="#f9fafb" />
      <circle cx="36" cy="22" r="2.2" fill="#00e5ff" />
      <defs>
        <linearGradient id="opt-glow" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#00e5ff" />
          <stop offset="1" stopColor="#00e5ff" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function BrowserAppIcon({ className = 'w-12 h-12' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="12"
        fill="#080a0f"
        stroke="#1e1e26"
        strokeWidth="1.5"
      />
      <rect
        x="3"
        y="3"
        width="42"
        height="42"
        rx="11"
        stroke="url(#browser-glow)"
        strokeWidth="1"
        strokeOpacity="0.6"
      />
      <circle cx="24" cy="24" r="11" stroke="#f9fafb" strokeOpacity="0.85" strokeWidth="2" />
      <ellipse
        cx="24"
        cy="24"
        rx="13.5"
        ry="5"
        transform="rotate(-28 24 24)"
        stroke="#00e5ff"
        strokeWidth="2.2"
      />
      <circle cx="24" cy="24" r="3.2" fill="#00e5ff" />
      <defs>
        <linearGradient id="browser-glow" x1="44" y1="4" x2="4" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#00e5ff" />
          <stop offset="1" stopColor="#00e5ff" stopOpacity="0" />
        </linearGradient>
      </defs>
    </svg>
  );
}
