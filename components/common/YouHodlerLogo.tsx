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
  const fullHeightClasses = {
    sm: "h-8",
    md: "h-10",
    lg: "h-14",
  };

  const iconOnlyClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-12 h-12",
  };

  const borderStyle =
    variant === "dark"
      ? "ring-1 ring-white/10 shadow-[0_2px_12px_rgba(37,99,235,0.28)]"
      : "ring-1 ring-slate-900/10 shadow-sm";

  if (!showText) {
    return (
      <div
        className={`inline-flex items-center justify-center overflow-hidden rounded-xl bg-[#050C1B] flex-shrink-0 select-none ${iconOnlyClasses[size]} ${borderStyle} ${className}`}
      >
        <img
          src="/logo.jpeg"
          alt="YouHodler"
          className="h-full w-full object-cover object-left scale-110 transition-transform group-hover:scale-115"
        />
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center overflow-hidden rounded-xl bg-[#050C1B] flex-shrink-0 select-none ${fullHeightClasses[size]} ${borderStyle} ${className}`}
    >
      <img
        src="/logo.jpeg"
        alt="YouHodler — Trade, Earn, Grow"
        className="h-full w-auto object-contain transition-transform group-hover:scale-[1.02]"
      />
    </div>
  );
}
