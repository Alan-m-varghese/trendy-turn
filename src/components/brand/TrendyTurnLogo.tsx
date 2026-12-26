import React from "react";
import { cn } from "@/lib/utils";

interface TrendyTurnLogoProps {
  variant?: "crimson" | "light" | "obsidian";
  showSubtitle?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function TrendyTurnMark({
  className,
  strokeColor = "currentColor",
}: {
  className?: string;
  strokeColor?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      {/* Bag handles */}
      <path
        d="M23 23V16C23 11.5817 26.5817 8 31 8H33C37.4183 8 41 11.5817 41 16V23"
        stroke={strokeColor}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M26.5 23V16.5C26.5 13.4624 28.9624 11 32 11C35.0376 11 37.5 13.4624 37.5 16.5V23"
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.65"
      />
      {/* Bag body */}
      <path
        d="M16.5 23H47.5L51 52H13L16.5 23Z"
        stroke={strokeColor}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Bag side depth crease */}
      <path
        d="M44 23L46.5 52"
        stroke={strokeColor}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />
      {/* Eyelets */}
      <circle cx="24" cy="28.5" r="1.75" fill={strokeColor} />
      <circle cx="40" cy="28.5" r="1.75" fill={strokeColor} />
      {/* Dynamic curved turn arrow */}
      <path
        d="M11 39.5C9.5 44.5 16.5 47.5 28.5 44.5C36.5 42.5 42.5 39 46.5 35.5"
        stroke={strokeColor}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M39.5 34L47.5 34.5L45.5 42.5"
        stroke={strokeColor}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TrendyTurnLogo({
  variant = "obsidian",
  showSubtitle = true,
  size = "md",
  className,
}: TrendyTurnLogoProps) {
  const palette = {
    crimson: {
      badgeBg: "bg-crimson-800 text-white",
      firstWord: "text-crimson-900",
      secondWord: "text-crimson-700",
      subtitle: "text-plum-muted",
    },
    light: {
      badgeBg: "bg-white/15 text-white border border-white/25",
      firstWord: "text-white",
      secondWord: "text-amber-soft",
      subtitle: "text-white/75",
    },
    obsidian: {
      badgeBg: "bg-crimson-800 text-white",
      firstWord: "text-obsidian",
      secondWord: "text-crimson-800",
      subtitle: "text-plum-muted",
    },
  }[variant];

  const dimensions = {
    sm: {
      box: "h-8 w-8 rounded-lg",
      mark: "h-5 w-5",
      title: "text-sm tracking-[0.04em]",
      sub: "text-[9px] tracking-[0.18em]",
    },
    md: {
      box: "h-8 w-8 rounded-lg sm:h-9 sm:w-9",
      mark: "h-4.5 w-4.5 sm:h-5.5 sm:w-5.5",
      title: "text-[13px] tracking-[0.02em] sm:text-[17px] sm:tracking-[0.03em]",
      sub: "text-[9px] tracking-[0.18em] sm:text-[9.5px] sm:tracking-[0.2em]",
    },
    lg: {
      box: "h-12 w-12 rounded-xl",
      mark: "h-8 w-8",
      title: "text-xl tracking-[0.04em]",
      sub: "text-[10.5px] tracking-[0.22em]",
    },
  }[size];

  return (
    <div
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap select-none sm:gap-2.5",
        className
      )}
    >
      <div
        className={cn(
          "flex shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105",
          palette.badgeBg,
          dimensions.box
        )}
      >
        <TrendyTurnMark className={dimensions.mark} />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={cn(
            "inline-flex items-baseline gap-1 font-sans uppercase sm:gap-1.5",
            dimensions.title
          )}
        >
          <span className={cn("font-extrabold", palette.firstWord)}>
            TRENDY
          </span>
          <span className={cn("font-semibold", palette.secondWord)}>
            TURN
          </span>
        </span>
        {showSubtitle && (
          <span
            className={cn(
              "mt-1 font-sans font-medium uppercase",
              palette.subtitle,
              dimensions.sub
            )}
          >
            Online Shoppy
          </span>
        )}
      </div>
    </div>
  );
}
