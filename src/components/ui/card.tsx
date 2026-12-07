// components/ui/Card.tsx
"use client";

import * as Slot from "@radix-ui/react-slot";
import { cn } from "@/libs/utils";
import type React from "react";

interface CardProps extends React.HTMLAttributes<HTMLElement> {
  /** if true, will render as a Slot (host can pass <a> / <section> / etc) */
  asChild?: boolean;
}

export function Card({ asChild = false, className, ...props }: CardProps) {
  const Comp = asChild ? Slot.Slot : "div";
  return (
    <Comp
      className={cn(
        "rounded-lg border border-cyan-400/30 bg-gray-800/50 shadow-sm",
        className
      )}
      {...props}
    />
  );
}

const slotify =
  (defaultTag: React.ElementType, baseClasses: string) =>
  ({ asChild = false, className, ...props }: CardProps) => {
    const Comp = asChild ? Slot.Slot : defaultTag;
    return (
      <Comp className={cn(baseClasses, className)} {...props} />
    );
  };

export const CardHeader = slotify("header", "flex flex-col space-y-1.5 p-6");
export const CardTitle  = slotify("h3",    "text-2xl font-semibold leading-none tracking-tight text-cyan-400");
export const CardDescription = slotify("p", "text-sm text-gray-300/70");
export const CardContent = slotify("div",   "p-6 pt-0");
export const CardFooter  = slotify("div",   "flex items-center p-6 pt-0");
