import { useEffect, useRef, useState, type ReactNode } from "react";
import { CartList } from "../components/CartList";
import { Icon } from "../components/Icon";
import { Keypad } from "../components/Keypad";
import { EmptyCard, HEADER_SPACE, ScreenHeader } from "../components/ScreenHeader";
import { SwipeToConfirm } from "../components/SwipeToConfirm";
import { eraseDigit, formatBRL, typeDigit } from "../lib/money";
import { useStore } from "../state/store";
import { cartTotal, cartUnits, MIN_UNITS } from "../state/types";

export function CartScreen() {
  const { state, dispatch, notify, step, key, primeStep } = useStore();
  const cart = state.cart;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [priceCents, setPriceCents] = useState(0);
  const [units, setUnits] = useState(MIN_UNITS);
  const [padOpen, setPadOpen] = useState(true);
  const [typing, setTyping] = useState(false);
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

  // The list sits at the bottom, next to the keypad: keep its end in view
  // when a product is added and when the keypad opens or closes
  useEffect(() => {
    if (cart.length > previousLength.current && !selectedId) {
      requestAnimationFrame(() =>
        scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" })
      );
    }
    previousLength.current = cart.length;
  }, [cart.length, selectedId]);

  useEffect(() => {
    if (selectedId) return;
    requestAnimationFrame(() => scroller.current?.scrollTo({ top: scroller.current.scrollHeight }));
  }, [padOpen]);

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
      setPadOpen(true);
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
    <div className="relative flex min-h-0 flex-1 flex-col">
      <ScreenHeader
        total={cart.length > 0 ? formatBRL(total) : undefined}
        detail={`${count} ${count === 1 ? "produto" : "produtos"}`}
      />

      <div
        ref={scroller}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4"
        style={{ paddingTop: HEADER_SPACE }}
      >
        {cart.length > 0 ? (
          // Short lists rest at the bottom, right above the keypad
          <div className="mt-auto flex flex-col">
            <CartList items={cart} selectedId={selectedId} onSelect={select} />
            {!padOpen && (
              <>
                <p className="mx-1 mt-3 text-center text-sm text-fg-disabled">
                  Toque em um produto para editar ou remover
                </p>
                <div className="mt-6 flex justify-center">
                  <SwipeToConfirm
                    label="Deslize para finalizar"
                    icon="shopping_cart"
                    onConfirm={finish}
                    onTap={() =>
                      notify({ kind: "info", text: "Arraste o carrinho até o fim para finalizar" })
                    }
                  />
                </div>
                <p className="mt-2 mb-4 text-center text-xs text-fg-disabled">
                  A compra fica guardada no Histórico
                </p>
              </>
            )}
          </div>
        ) : (
          <EmptyCart />
        )}
      </div>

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
        padOpen={padOpen}
        onPadOpen={setPadOpen}
        onConfirm={confirm}
        onDelete={remove}
        typing={typing}
        onTyping={setTyping}
        onUnitsLimit={() => notify({ kind: "alert", text: "A quantidade máxima é 99" })}
        onStep={step}
        onPrime={primeStep}
      />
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
    <div className="mb-2 flex flex-1 flex-col">
      <EmptyCard>
        <div className="mb-4 flex size-20 items-center justify-center rounded-full bg-raised [@media(max-height:760px)]:hidden">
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
            <li key={step.text} className="flex items-center gap-3.5 rounded-2xl bg-raised px-3.5 py-2.5 text-left">
              <span className="flex w-23 shrink-0 justify-center gap-1">{step.keys}</span>
              <span className="text-sm">{step.text}</span>
            </li>
          ))}
        </ol>
      </EmptyCard>
    </div>
  );
}
