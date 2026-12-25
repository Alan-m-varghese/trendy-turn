import React from "react";
import { cn } from "@/lib/utils";

type BadgeTone = "crimson" | "amber" | "obsidian" | "ivory" | "outline";

interface BadgeProps {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  crimson: "bg-crimson-800 text-white",
  amber: "bg-amber-soft text-amber-warm border border-amber-warm/25",
  obsidian: "bg-obsidian text-white",
  ivory: "bg-ivory/95 text-obsidian border border-sand-border backdrop-blur-sm",
  outline: "bg-transparent text-crimson-800 border border-crimson-800/35",
};

export function Badge({ children, tone = "crimson", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
