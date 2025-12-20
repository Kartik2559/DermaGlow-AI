import React from 'react';

interface Props {
  className?: string;
}

const Logo: React.FC<Props> = ({ className = "w-12 h-12" }) => {
  return (
    <svg 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className={className}
      aria-label="DermaGlow AI Logo"
    >
      <defs>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* 
        1. Indigo (Faith/Trust): The Profile 
        Represents the reliable AI analysis and medical foundation.
      */}
      <path 
        d="M45 25C58 25 68 35 68 50C68 62 60 70 55 80" 
        stroke="#4F46E5" 
        strokeWidth="3" 
        strokeLinecap="round" 
      />
      
      {/* 
        2. Teal (Health/Nature): The Leaf / Hair 
        Represents organic care, growth, and natural skin health.
      */}
      <path 
        d="M45 25C32 25 22 35 28 55C28 55 25 40 45 40" 
        stroke="#14B8A6" 
        strokeWidth="3" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />

      {/* 
        3. Amber (Attraction/Glow): The Sparkle 
        Represents the "Glow", energy, and the resulting beauty.
      */}
      <path 
        d="M72 30L74 34L78 36L74 38L72 42L70 38L66 36L70 34L72 30Z" 
        fill="#FBBF24" 
        filter="url(#glow)"
      />
      
      {/* Secondary glow dot */}
      <circle cx="28" cy="55" r="2" fill="#14B8A6" opacity="0.6" />
    </svg>
  );
};

export default Logo;