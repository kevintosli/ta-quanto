import { useNav } from "../../hooks/useNav";
import { IconButton } from "../../ui/IconButton";

/**
 * Two floating glass buttons over the top of the cart: the purchase
 * history on the left, the settings on the right.
 */
export function TopBar() {
  const { setTab } = useNav();
  return (
    <tq-top-bar
      className="pointer-events-none absolute inset-x-4 z-20 flex justify-between"
      style={{ top: "calc(var(--tq-top) + 4px)" }}
    >
      <IconButton className="pointer-events-auto" icon="history" label="Histórico" onClick={() => setTab("historico")} />
      <IconButton className="pointer-events-auto" icon="settings" label="Ajustes" onClick={() => setTab("ajustes")} />
    </tq-top-bar>
  );
}
