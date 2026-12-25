"use client";

import React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonVariant = "crimson" | "obsidian" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "children"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  fullWidth?: boolean;
  children: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  crimson:
    "bg-crimson-800 text-white hover:bg-crimson-900 shadow-sm shadow-crimson-950/15 border border-transparent",
  obsidian:
    "bg-obsidian text-white hover:bg-crimson-900 shadow-sm border border-transparent",
  secondary:
    "bg-alabaster text-obsidian hover:bg-sand-border/60 border border-sand-border",
  outline:
    "bg-transparent text-obsidian border border-obsidian/25 hover:border-crimson-800 hover:text-crimson-800",
  ghost:
    "bg-transparent text-obsidian hover:bg-alabaster border border-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-xs tracking-[0.12em]",
  md: "h-11 px-6 text-xs tracking-[0.14em]",
  lg: "h-13 px-8 text-xs sm:text-sm tracking-[0.15em]",
};

export function Button({
  variant = "crimson",
  size = "md",
  isLoading = false,
  fullWidth = false,
  className,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileHover={disabled || isLoading ? undefined : { y: -1 }}
      whileTap={disabled || isLoading ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      disabled={disabled || isLoading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full font-semibold uppercase transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-crimson-800 disabled:pointer-events-none disabled:opacity-45 cursor-pointer",
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </motion.button>
  );
}
