import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { displayName, ItemList, lineTotal } from "../../domain/Item";
import { Money } from "../../domain/Money";
import type { Purchase } from "../../domain/Purchase";
import { useNav } from "../../hooks/useNav";
import { useStore } from "../../state/store";
import { EmptyState } from "../../ui/EmptyState";
import { Icon } from "../../ui/Icon";
import { ItemColumns } from "../../ui/ItemColumns";
import { SheetHeader } from "../../ui/SheetHeader";

const DAY = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "numeric", month: "short" });
const TIME = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

/** "Hoje, 14:32", "Ontem, 09:10" or "Sáb., 29 de nov." (Figma "Compra"). */
function when(iso: string, now = new Date()) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  if (sameDay(date, now)) return `Hoje, ${TIME.format(date)}`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (sameDay(date, yesterday)) return `Ontem, ${TIME.format(date)}`;
  return capitalize(DAY.format(date));
}

/** An open purchase shows this many products, then "+ N produtos". */
const PREVIEW_ROWS = 6;

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Past purchases: open one to see its products, reuse it or delete it. */
export function HistoryScreen() {
  const { state } = useStore();
  const [openId, setOpenId] = useState<string | null>(null);
  const history = state.history;
  const total = Money.sum(history.map((p) => new ItemList(p.items).total()));

  return (
    <tq-history className="relative flex min-h-0 flex-1 flex-col">
      <SheetHeader
        title="Histórico"
        detail={history.length > 0 ? `${plural(history.length, "compra", "compras")} · ${total.formatBRL()}` : undefined}
      />
      <div
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4"
        style={{ paddingBottom: "calc(var(--tq-bottom) + 16px)" }}
      >
        {history.length === 0 ? (
          <EmptyState icon="history" title="Nenhuma compra ainda">
            Quando você finalizar um carrinho, a compra fica guardada aqui com a data e o total.
          </EmptyState>
        ) : (
          <ul className="flex flex-col gap-2">
            {history.map((purchase) => (
              <PurchaseCard
                key={purchase.id}
                purchase={purchase}
                open={openId === purchase.id}
                onToggle={() => setOpenId(openId === purchase.id ? null : purchase.id)}
              />
            ))}
          </ul>
        )}
      </div>
    </tq-history>
  );
}

type CardProps = { purchase: Purchase; open: boolean; onToggle: () => void };

function PurchaseCard({ purchase, open, onToggle }: CardProps) {
  const { dispatch, notify } = useStore();
  const { setTab } = useNav();
  const reduce = useReducedMotion();
  const list = new ItemList(purchase.items);
  const detailsId = `purchase-${purchase.id}`;
  const [showAll, setShowAll] = useState(false);
  const hidden = showAll ? 0 : Math.max(0, purchase.items.length - PREVIEW_ROWS);
  const rows = hidden > 0 ? purchase.items.slice(0, PREVIEW_ROWS) : purchase.items;

  const reuse = () => {
    dispatch({ type: "history/reuse", id: purchase.id });
    notify({ kind: "success", text: "Produtos na lista de compras", undoable: true });
    setTab("carrinho");
  };
  const remove = () => {
    dispatch({ type: "history/remove", id: purchase.id });
    notify({ kind: "info", text: "Compra apagada", undoable: true });
  };

  return (
    <li className={`overflow-hidden rounded-[32px] transition-colors ${open ? "bg-card" : ""}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={onToggle}
        className="flex w-full items-center gap-3 rounded-[32px] px-5 py-3.5 text-left active:bg-holo"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-base font-medium text-fg-highlight">{when(purchase.finishedAt)}</span>
          <span className="block text-sm text-fg-secondary">{plural(list.units(), "produto", "produtos")}</span>
        </span>
        <span className="tabular text-lg font-medium whitespace-nowrap text-fg-highlight">{list.total().formatBRL()}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="flex text-fg-secondary">
          <Icon name="chevron-down" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={detailsId}
            initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
            className="overflow-hidden"
          >
            <ul>
              {rows.map((item) => (
                <li key={item.id}>
                  <ItemColumns
                    className="h-11 px-5 text-fg-secondary"
                    name={<span className={item.name ? "" : "text-fg-disabled"}>{displayName(item)}</span>}
                    units={item.units}
                    amount={lineTotal(item).format()}
                  />
                </li>
              ))}
            </ul>
            {hidden > 0 ? (
              <button type="button" onClick={() => setShowAll(true)} className="block px-5 pt-1 pb-3 text-sm text-fg-secondary">
                + {plural(hidden, "produto", "produtos")}
              </button>
            ) : (
              <div className="h-3" />
            )}
            <div className="flex gap-2 px-4 pb-4">
              <button
                type="button"
                className="tq-press flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-brand font-medium text-on-brand"
                onClick={reuse}
              >
                <Icon name="cart-plus" size={22} text="body-strong" onLight />
                Reutilizar
              </button>
              <button
                type="button"
                className="tq-press flex h-12 items-center justify-center gap-2 rounded-full bg-button px-5 font-medium text-destructive"
                onClick={remove}
              >
                <Icon name="trash" size={22} text="body-strong" />
                Apagar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
