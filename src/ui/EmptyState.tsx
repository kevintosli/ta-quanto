import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

type Props = { icon: IconName; title: string; children?: ReactNode; className?: string };

/** Centered icon, title and a short explanation, for lists with nothing in them. */
export function EmptyState({ icon, title, children, className = "" }: Props) {
  return (
    <tq-empty-state className={`m-auto flex flex-col items-center gap-2 px-8 py-6 text-center ${className}`}>
      <span className="flex size-18 items-center justify-center rounded-full bg-raised [@media(max-height:640px)]:hidden">
        <Icon name={icon} size={32} />
      </span>
      <h2 className="text-lg font-medium text-fg-highlight">{title}</h2>
      {children && <p className="max-w-72 text-sm text-fg-secondary">{children}</p>}
    </tq-empty-state>
  );
}
