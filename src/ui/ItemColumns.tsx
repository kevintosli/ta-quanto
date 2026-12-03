import type { ReactNode } from "react";

type Props = {
  name: ReactNode;
  units: ReactNode;
  amount: ReactNode;
  className?: string;
};

/**
 * The three aligned columns used everywhere a product shows up: name,
 * quantity (48px, centered) and amount (80px, right-aligned). The list
 * rows, the total, the shopping list and the entry field all line up.
 */
export function ItemColumns({ name, units, amount, className = "" }: Props) {
  return (
    <span className={`flex w-full min-w-0 items-center gap-2 ${className}`}>
      <span className="min-w-0 flex-1 truncate text-left">{name}</span>
      <span className="tabular w-12 shrink-0 text-center">{units}</span>
      <span className="tabular min-w-20 shrink-0 text-right whitespace-nowrap">{amount}</span>
    </span>
  );
}
