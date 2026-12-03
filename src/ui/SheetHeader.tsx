import { useNav } from "../hooks/useNav";
import { IconButton } from "./IconButton";

type Props = { title: string; detail?: string };

/**
 * Top of the secondary screens (Histórico, Ajustes): the title, a line of
 * detail and ✕ back to the market.
 */
export function SheetHeader({ title, detail }: Props) {
  const { setTab } = useNav();
  return (
    <tq-sheet-header className="flex shrink-0 items-center gap-3 pt-3 pr-4 pb-4 pl-9" style={{ marginTop: "var(--tq-top)" }}>
      <span className="min-w-0 flex-1">
        <h1 className="truncate text-[32px] leading-10 font-medium text-fg-highlight">{title}</h1>
        {detail && <p className="truncate text-sm text-fg-secondary">{detail}</p>}
      </span>
      <IconButton icon="close" label="Voltar ao mercado" look="solid" onClick={() => setTab("carrinho")} />
    </tq-sheet-header>
  );
}
