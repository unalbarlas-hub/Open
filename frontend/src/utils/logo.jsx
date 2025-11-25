import React from 'react';

export const AtlasLogo = ({ className = "w-8 h-8" }) => (
  <svg 
    className={className}
    viewBox="0 0 48 48" 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="atlasGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#00B4FF" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#00B4FF" stopOpacity="0.35" />
      </linearGradient>
    </defs>
    <circle cx="24" cy="24" r="12" fill="url(#atlasGrad)" />
    <path 
      d="M24 8c-3.5 0-6.6 1.6-8.6 4.1 2.2 1 4.6 1.6 7.1 1.6 4.7 0 8.9-1.8 11.9-4.7C31.9 8.7 28.1 8 24 8Z" 
      fill="#203A5F" 
      opacity=".35" 
    />
    <path 
      d="M18.5 22c1.4-2.1 3.8-3.5 6.5-3.5 2.7 0 5.1 1.4 6.5 3.5l2.5 8.5c.4 1.3-.6 2.5-2 2.5H18c-1.4 0-2.4-1.2-2-2.5l2.5-8.5Z" 
      fill="#203A5F" 
    />
    <circle cx="25" cy="18" r="2.5" fill="#00B4FF" />
  </svg>
);

export const AtlasLogoFull = ({ className = "h-8" }) => (
  <div className={`flex items-center gap-2 ${className}`}>
    <AtlasLogo className="w-8 h-8" />
    <span className="font-semibold text-lg" style={{ color: 'var(--brand-primary)' }}>
      Atlas Yazılım
    </span>
  </div>
);
