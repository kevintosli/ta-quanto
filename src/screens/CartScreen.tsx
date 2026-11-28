import { useEffect, useRef, useState, type ReactNode } from "react";
import { CartList } from "../components/CartList";
import { Icon } from "../components/Icon";
import { Keypad } from "../components/Keypad";
import { SwipeToConfirm } from "../components/SwipeToConfirm";
import { eraseDigit, formatBRL, typeDigit } from "../lib/money";
import { useHeight } from "../lib/useHeight";
import { useStore } from "../state/store";
import { cartTotal, cartUnits, MIN_UNITS } from "../state/types";

type Props = {
  /** The phone keyboard is open for the product name. */
  onTyping: (typing: boolean) => void;
  typing: boolean;
  /** Height of the floating keypad, for the list's bottom padding. */
  onDockHeight: (height: number) => void;
};

export function CartScreen({ typing, onTyping, onDockHeight }: Props) {
  const { state, dispatch, notify, step, key, primeStep } = useStore();
  const cart = state.cart;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [priceCents, setPriceCents] = useState(0);
  const [units, setUnits] = useState(MIN_UNITS);
  const [padOpen, setPadOpen] = useState(true);
  const dock = useHeight<HTMLDivElement>(onDockHeight);
  const scroller = useRef<HTMLDivElement>(null);
  const previousLength = useRef(cart.length);

  const reset = () => {
    setSelectedId(null);
    setName("");
    setPriceCents(0);
    setUnits(MIN_UNITS);
  };

  // If the selected product disappears (removed, undo…), leave edit mode
  useEffect(() => {
    if (selectedId && !cart.some((item) => item.id === selectedId)) reset();
  }, [cart, selectedId]);

  // Show the product that was just added at the end of the list
  useEffect(() => {
    if (cart.length > previousLength.current && !selectedId) {
      requestAnimationFrame(() =>
        scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" })
      );
    }
    previousLength.current = cart.length;
  }, [cart.length, selectedId]);

  const select = (id: string) => {
    if (id === selectedId) return reset();
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    setSelectedId(id);
    setPadOpen(true);
    setName(item.name);
    setPriceCents(item.priceCents);
    setUnits(item.units);
  };

  const confirm = () => {
    const trimmed = name.trim();
    if (priceCents === 0) {
      return notify({
        kind: "alert",
        text: selectedId ? "Digite um valor para salvar" : "Digite o preço no teclado para adicionar",
      });
    }
    const item = { name: trimmed, units, priceCents };
    if (selectedId) {
      dispatch({ type: "update", id: selectedId, item });
      notify({ kind: "success", text: "Alterações salvas" });
    } else {
      dispatch({ type: "add", item });
      notify({ kind: "success", text: `${trimmed || "Produto"} adicionado ao carrinho` });
    }
    reset();
  };

  const remove = () => {
    if (!selectedId) return;
    const item = cart.find((i) => i.id === selectedId);
    dispatch({ type: "remove", id: selectedId });
    notify({ kind: "info", text: `${item?.name || "Produto"} removido`, undoable: true });
    reset();
  };

  const finish = () => {
    reset();
    dispatch({ type: "finish", now: new Date().toISOString() });
    notify({ kind: "info", text: "Compra guardada no histórico", undoable: true });
  };

  const total = cartTotal(cart);
  const count = cartUnits(cart);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {cart.length > 0 && (
        <header
          className="flex items-center justify-between gap-3 px-5 pb-4"
          style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 16px)" }}
        >
          <h1 className="text-[34px] leading-[1.3] font-semibold [font-feature-settings:'ss02'_1]">
            Carrinho
          </h1>
          <div className="flex min-w-0 flex-col items-end px-1 text-right" aria-live="polite">
            <span className="tabular -mb-1 text-2xl leading-[1.3] font-semibold whitespace-nowrap">
              {formatBRL(total)}
            </span>
            <span className="text-sm leading-[1.4] text-fg-secondary">
              {count} {count === 1 ? "produto" : "produtos"}
            </span>
          </div>
        </header>
      )}
      <div
        ref={scroller}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain pt-1"
        style={{ paddingBottom: "calc(var(--dock-h) + var(--nav-h) + 16px)" }}
      >
        {cart.length > 0 ? (
          <>
            <CartList items={cart} selectedId={selectedId} onSelect={select} />
            <p className="mx-5 mt-3 text-center text-sm text-fg-disabled">
              Toque em um produto para editar ou remover
            </p>
            <div className="mx-5 mt-6 flex justify-center">
              <SwipeToConfirm
                label="Deslize para finalizar"
                icon="shopping_cart"
                onConfirm={finish}
                onTap={() =>
                  notify({ kind: "info", text: "Arraste o carrinho até o fim para finalizar" })
                }
              />
            </div>
            <p className="mx-5 mt-2 text-center text-xs text-fg-disabled">
              A compra fica guardada no Histórico
            </p>
          </>
        ) : (
          <EmptyCart />
        )}
      </div>

      {/* The keypad floats over the list, right above the tabs */}
      <div ref={dock} className="absolute inset-x-0" style={{ bottom: "var(--nav-h)" }}>
      <Keypad
        editing={!!selectedId}
        name={name}
        onName={setName}
        priceCents={priceCents}
        units={units}
        onUnits={setUnits}
        onDigit={(digit) => {
          primeStep();
          key();
          const next = typeDigit(priceCents, digit);
          if (next === null) notify({ kind: "alert", text: "Esse é o maior preço que dá para digitar" });
          else setPriceCents(next);
        }}
        onErase={() => {
          primeStep();
          key();
          setPriceCents(eraseDigit(priceCents));
        }}
        onClose={() => {
          // ✕ discards what was typed (or cancels the edit) and closes the pad
          reset();
          setPadOpen(false);
        }}
        padOpen={padOpen}
        onOpenPad={() => setPadOpen(true)}
        onConfirm={confirm}
        onDelete={remove}
        typing={typing}
        onTyping={onTyping}
        onUnitsLimit={() => notify({ kind: "alert", text: "A quantidade máxima é 99" })}
        onStep={step}
        onPrime={primeStep}
      />
      </div>
    </div>
  );
}

function Chip({ children, accent = false }: { children: ReactNode; accent?: boolean }) {
  return (
    <span
      className={`inline-flex size-7 items-center justify-center rounded-full font-digits text-[15px] ${
        accent ? "bg-accent text-on-accent" : "bg-holo text-fg"
      }`}
    >
      {children}
    </span>
  );
}

function EmptyCart() {
  return (
    <div
      className="flex min-h-full flex-col items-center justify-center px-8 py-6 text-center"
      style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 24px)" }}
    >
      <div className="mb-4 flex size-20 items-center justify-center rounded-full bg-card shadow-tq [@media(max-height:640px)]:hidden">
        <Icon name="shopping_cart" size={40} />
      </div>
      <h2 className="text-xl font-semibold">Seu carrinho está vazio</h2>
      <p className="mt-1 text-sm text-fg-secondary [@media(max-height:700px)]:hidden">
        Some as compras enquanto passeia pelo mercado.
      </p>
      <ol className="mt-6 flex w-full max-w-80 flex-col gap-2.5 [@media(max-height:700px)]:mt-3">
        {[
          { keys: [<Chip key="7">7</Chip>, <Chip key="8">8</Chip>, <Chip key="9">9</Chip>], text: "Digite o preço do produto" },
          {
            keys: [
              <Chip key="up"><Icon name="keyboard_arrow_up" size={20} /></Chip>,
              <Chip key="down"><Icon name="keyboard_arrow_down" size={20} /></Chip>,
            ],
            text: "Ajuste a quantidade",
          },
          { keys: [<Chip key="ok" accent><Icon name="check" size={20} /></Chip>], text: "Adicione ao carrinho" },
        ].map((step) => (
          <li key={step.text} className="flex items-center gap-3.5 rounded-2xl bg-card px-3.5 py-2.5 text-left">
            <span className="flex w-23 shrink-0 justify-center gap-1">{step.keys}</span>
            <span className="text-sm">{step.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
