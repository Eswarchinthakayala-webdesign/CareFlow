import React from 'react';

const Logo = ({ className, showText = true }) => {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
        {/* Logo Mark */}
      <div className="relative w-10 h-10 flex-shrink-0 group">
         {/* Glow Effect */}
         <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full group-hover:bg-blue-400/40 transition-all duration-500"></div>
         
        <svg viewBox="0 0 512 512" fill="none" className="w-full h-full relative z-10 drop-shadow-2xl">
            <defs>
                <linearGradient id="cyber-grad" x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#3B82F6" />
                    <stop offset="50%" stopColor="#06B6D4" />
                    <stop offset="100%" stopColor="#8B5CF6" />
                </linearGradient>
                <filter id="neon-glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="15" result="coloredBlur"/>
                    <feMerge>
                        <feMergeNode in="coloredBlur"/>
                        <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                </filter>
            </defs>
            
            {/* Outer Ring */}
            <path d="M256 60 C147 60 60 147 60 256 C60 365 147 452 256 452 C365 452 452 365 452 256 C452 147 365 60 256 60 Z" fill="#17aab8ff" stroke="url(#cyber-grad)" strokeWidth="40" strokeOpacity="0.8" />
            
            {/* Inner Tech Details */}
            <path d="M256 120 V160 M256 352 V392 M120 256 H160 M352 256 H392" fill="#000" stroke="white" strokeWidth="20" strokeLinecap="round" opacity="0.5" />
            
            {/* Heartbeat Pulse */}
            <path d="M170 256 L220 256 L256 160 L292 352 L328 256 L370 256" fill="#000" stroke="white" strokeWidth="32" strokeLinecap="round" strokeLinejoin="round" filter="url(#neon-glow)" />
        </svg>
      </div>

      {/* Brand Name */}
      {showText && (
          <div className="flex flex-col justify-center">
            <h1 className="text-2xl font-[900] tracking-tighter leading-none text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-teal-500 to-indigo-600 font-sans">
                CareFlow
            </h1>
          </div>
      )}
    </div>
  );
};

export default Logo;
