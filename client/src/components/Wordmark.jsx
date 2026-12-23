import React from 'react';

export function Wordmark({ size = 'md', className = '', showMonogram = true }) {
  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl',
  };

  const markSizes = {
    sm: 24,
    md: 28,
    lg: 34,
    xl: 42,
  };

  const currentMarkSize = markSizes[size] || 28;

  return (
    <div className={`inline-flex items-center gap-2.5 font-semibold tracking-tight text-primary select-none ${className}`}>
      {showMonogram && (
        <svg
          width={currentMarkSize}
          height={currentMarkSize}
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0 transition-transform duration-200 hover:scale-105"
        >
          <defs>
            <linearGradient id="veyra-mark-bg" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1F4D3A" />
              <stop offset="100%" stopColor="#2F7357" />
            </linearGradient>
          </defs>
          <rect width="36" height="36" rx="10" fill="url(#veyra-mark-bg)" />
          {/* Left geometric ribbon */}
          <path
            d="M9.5 10.5L16.2 25.5H19.4L12.7 10.5H9.5Z"
            fill="#F8F8F5"
          />
          {/* Right angled lens wing */}
          <path
            d="M26.5 10.5L19.8 25.5H16.6L23.3 10.5H26.5Z"
            fill="#A7F3D0"
            fillOpacity="0.92"
          />
          {/* Subtle apex accent dot */}
          <circle cx="18" cy="11.5" r="2" fill="#F8F8F5" />
        </svg>
      )}
      <span className={`font-serif font-semibold tracking-tight ${sizeClasses[size] || 'text-xl'}`}>
        Veyra
      </span>
    </div>
  );
}
