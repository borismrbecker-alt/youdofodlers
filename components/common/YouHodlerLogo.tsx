import React from "react";

interface YouHodlerLogoProps {
  size?: "sm" | "md" | "lg";
  variant?: "dark" | "light";
  className?: string;
  showText?: boolean;
}

export default function YouHodlerLogo({
  size = "md",
  variant = "dark",
  className = "",
  showText = true,
}: YouHodlerLogoProps) {
  const iconSizes = {
    sm: "w-7 h-7 rounded-lg",
    md: "w-8 h-8 rounded-xl",
    lg: "w-10 h-10 rounded-2xl",
  };

  const svgSizes = {
    sm: "w-4 h-4",
    md: "w-4.5 h-4.5",
    lg: "w-6 h-6",
  };

  const textSizes = {
    sm: "text-base",
    md: "text-lg",
    lg: "text-2xl",
  };

  const textColor = variant === "dark" ? "text-white" : "text-slate-900";

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* ── Iconic YouHodler Rounded Squircle Emblem ── */}
      <div
        className={`${iconSizes[size]} bg-gradient-to-br from-blue-500 via-blue-600 to-indigo-700 flex items-center justify-center flex-shrink-0 shadow-[0_2px_10px_rgba(37,99,235,0.35),inset_0_1px_0_rgba(255,255,255,0.25)] transition-transform group-hover:scale-105`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={`${svgSizes[size]} text-white`}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Dual geometric pillar glyph (YouHodler signature liquidity & growth mark) */}
          <rect x="5" y="8" width="4.5" height="11" rx="2.25" fill="currentColor" />
          <rect x="14.5" y="4" width="4.5" height="15" rx="2.25" fill="currentColor" />
          <circle cx="16.75" cy="4" r="1.5" fill="rgba(255,255,255,0.7)" />
        </svg>
      </div>

      {showText && (
        <span
          className={`font-bold tracking-tight font-sans ${textSizes[size]} ${textColor} leading-none flex items-center`}
        >
          YouHodler<span className="text-blue-500 font-extrabold">.</span>
        </span>
      )}
    </div>
  );
}
