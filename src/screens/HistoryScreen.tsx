import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Icon } from "../components/Icon";
import { EmptyCard, HEADER_SPACE, ScreenHeader } from "../components/ScreenHeader";
import { formatAmount, formatBRL } from "../lib/money";
import { useStore } from "../state/store";
import { cartTotal, cartUnits, lineTotal, type Purchase } from "../state/types";

const DAY = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "numeric", month: "short" });
const TIME = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });

function when(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${DAY.format(date).replace(/\./g, "")} · ${TIME.format(date)}`;
}

export function HistoryScreen({ onReused }: { onReused: () => void }) {
  const { state } = useStore();
  const [openId, setOpenId] = useState<string | null>(null);
  const history = state.history;
  const total = history.reduce((sum, p) => sum + cartTotal(p.items), 0);

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <ScreenHeader
        total={history.length > 0 ? formatBRL(total) : undefined}
        detail={`${history.length} ${history.length === 1 ? "compra" : "compras"}`}
      />
      <div
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4"
        style={{ paddingTop: HEADER_SPACE, paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 24px)" }}
      >
        {history.length === 0 ? (
          <EmptyCard>
            <div className="mb-4 flex size-20 items-center justify-center rounded-full bg-raised">
              <Icon name="history" size={40} />
            </div>
            <h2 className="text-xl font-semibold">Nenhuma compra ainda</h2>
            <p className="mt-1 max-w-72 text-sm text-fg-secondary">
              Quando você finalizar um carrinho, a compra fica guardada aqui com a data e o total.
            </p>
          </EmptyCard>
        ) : (
          <ul className="flex flex-col gap-3">
            {history.map((purchase) => (
              <PurchaseCard
                key={purchase.id}
                purchase={purchase}
                open={openId === purchase.id}
                onToggle={() => setOpenId(openId === purchase.id ? null : purchase.id)}
                onReused={onReused}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

type CardProps = {
  purchase: Purchase;
  open: boolean;
  onToggle: () => void;
  onReused: () => void;
};

function PurchaseCard({ purchase, open, onToggle, onReused }: CardProps) {
  const { dispatch, notify } = useStore();
  const reduce = useReducedMotion();
  const units = cartUnits(purchase.items);
  const detailsId = `purchase-${purchase.id}`;

  return (
    <li className="overflow-hidden rounded-[28px] bg-card">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-5 py-4 text-left active:bg-holo"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-base font-semibold first-letter:uppercase">{when(purchase.finishedAt)}</span>
          <span className="block text-sm text-fg-secondary">
            {units} {units === 1 ? "produto" : "produtos"}
          </span>
        </span>
        <span className="tabular text-lg font-semibold whitespace-nowrap">
          {formatBRL(cartTotal(purchase.items))}
        </span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="flex text-fg-secondary">
          <Icon name="expand_more" size={24} />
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
            <ul className="border-t border-stroke px-2 py-2">
              {purchase.items.map((item) => (
                <li key={item.id} className="flex h-10 items-center gap-2 px-3 text-[15px]">
                  <span className={`min-w-0 flex-1 truncate ${item.name ? "" : "text-fg-disabled"}`}>
                    {item.name || "Sem nome"}
                  </span>
                  <span className="tabular w-10 text-center">{item.units}</span>
                  <span className="tabular flex min-w-20 gap-2">
                    <span>R$</span>
                    <span className="flex-1 text-right">{formatAmount(lineTotal(item))}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="flex gap-2 px-4 pb-4">
              <button
                type="button"
                className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-accent font-semibold text-on-accent"
                onClick={() => {
                  dispatch({ type: "history/reuse", id: purchase.id });
                  notify({ kind: "success", text: `${units} ${units === 1 ? "produto voltou" : "produtos voltaram"} ao carrinho`, undoable: true });
                  onReused();
                }}
              >
                <Icon name="add_shopping_cart" size={22} />
                Reutilizar
              </button>
              <button
                type="button"
                className="flex h-11 items-center justify-center gap-2 rounded-full bg-holo px-4 text-destructive"
                onClick={() => {
                  dispatch({ type: "history/remove", id: purchase.id });
                  notify({ kind: "info", text: "Compra apagada", undoable: true });
                }}
              >
                <Icon name="delete" size={22} />
                Apagar
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
