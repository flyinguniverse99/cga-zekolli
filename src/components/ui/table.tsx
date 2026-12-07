"use client";

import * as Slot from "@radix-ui/react-slot";
import type React from "react";
import { cn } from "@/libs/utils";

interface AsChildProps {
  asChild?: boolean;
}

interface TableProps extends React.HTMLAttributes<HTMLTableElement>, AsChildProps {}
export function Table({ asChild = false, className, ...props }: TableProps) {
  const Comp: React.ElementType = asChild ? Slot.Slot : "table";
  return (
    <div className="w-full overflow-auto">
      <Comp
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  );
}

interface TableSectionProps extends React.HTMLAttributes<HTMLTableSectionElement>, AsChildProps {}
const createSection = (
  defaultTag: keyof React.JSX.IntrinsicElements,
  baseClasses: string
) => {
  return function Section({ asChild = false, className, ...props }: TableSectionProps) {
    const Comp: React.ElementType = asChild ? Slot.Slot : defaultTag;
    return <Comp className={cn(baseClasses, className)} {...props} />;
  };
};

export const TableHeader = createSection("thead", "bg-gray-800/50");
export const TableBody = createSection(
  "tbody",
  "[&_tr:last-child]:border-0"
);
export const TableFooter = createSection(
  "tfoot",
  "bg-gray-800/50 font-medium text-gray-300"
);

interface RowProps extends React.HTMLAttributes<HTMLTableRowElement>, AsChildProps {}
export function TableRow({ asChild = false, className, ...props }: RowProps) {
  const Comp: React.ElementType = asChild ? Slot.Slot : "tr";
  return (
    <Comp
      className={cn(
        "border-b border-gray-700 transition-colors hover:bg-gray-700/50",
        className
      )}
      {...props}
    />
  );
}

interface CellProps extends React.ThHTMLAttributes<HTMLTableCellElement>, AsChildProps {}
export function TableHead({ asChild = false, className, ...props }: CellProps) {
  const Comp: React.ElementType = asChild ? Slot.Slot : "th";
  return (
    <Comp
      className={cn(
        "h-12 px-4 text-left align-middle font-medium text-gray-300",
        "first:rounded-tl-md last:rounded-tr-md",
        className
      )}
      {...props}
    />
  );
}

interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement>, AsChildProps {}
export function TableCell({ asChild = false, className, ...props }: TableCellProps) {
  const Comp: React.ElementType = asChild ? Slot.Slot : "td";
  return (
    <Comp className={cn("p-4 align-middle text-gray-300", className)} {...props} />
  );
}
