import { motion, useMotionValue, useMotionValueEvent, useTransform } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { useScrollFade } from "@animate-ui/react/primitives/effects/scroll-fade";
import { CartList } from "../components/CartList";
import { Icon } from "../components/Icon";
import { Keypad } from "../components/Keypad";
import { EmptyCard, ScreenHeader } from "../components/ScreenHeader";
import { SwipeToConfirm } from "../components/SwipeToConfirm";
import { eraseDigit, formatBRL, priceJoke, TOO_LONG_JOKE, typeDigit } from "../lib/money";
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
  // Animate UI scroll fade: the list fades out at the edge it scrolls
  // past (under the header, above the handle), and rows near those edges
  // shrink a little. No blur: per-row blur filters inside the masked list
  // make Safari draw magenta seams between rows while scrolling.
  useScrollFade(scroller, { size: 40, blur: 0, enabled: cart.length > 0 });
  // The screen has two parts, information (list) and controls (keypad).
  // Dragging the handle resizes the controls and, in step, reshapes the
  // information: the list footer (finish, hints) grows in as they shrink.
  const openness = useMotionValue(padOpen ? 1 : 0);
  const footer = useRef<HTMLDivElement>(null);
  const [footerH, setFooterH] = useState(0);
  useLayoutEffect(() => {
    const el = footer.current;
    if (!el) return;
    const measure = () => setFooterH(el.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [cart.length > 0]);
  const footerHeight = useTransform(openness, (o) => (1 - o) * footerH);
  const footerOpacity = useTransform(openness, [0, 0.6], [1, 0]);
  const [footerActive, setFooterActive] = useState(!padOpen);
  useMotionValueEvent(openness, "change", (o) => setFooterActive(o < 0.5));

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

  // Scroll just enough for the product being edited to show between the
  // floating header and the keypad
  const revealSelected = () => {
    const el = scroller.current;
    const row = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!el || !row) return false;
    const header = document.querySelector("header")?.getBoundingClientRect();
    const top = (header?.bottom ?? el.getBoundingClientRect().top) + 8;
    const bottom = el.getBoundingClientRect().bottom - 8;
    const r = row.getBoundingClientRect();
    if (r.bottom > bottom) el.scrollTop += r.bottom - bottom;
    else if (r.top < top) el.scrollTop -= top - r.top;
    return true;
  };
  const revealRef = useRef(revealSelected);
  revealRef.current = revealSelected;

  // When a product is picked for editing (the keypad may open and push it
  // out of view), bring it into view
  useEffect(() => {
    if (!selectedId) return;
    requestAnimationFrame(() => revealRef.current());
  }, [selectedId]);

  // The list sits at the bottom, next to the keypad: while the keypad
  // grows or shrinks (even mid-drag), keep the product being edited in
  // view, or else the end of the list if it was showing. After an add,
  // CartList scrolls it.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let atEnd = true;
    const onScroll = () => {
      atEnd = el.scrollHeight - el.clientHeight - el.scrollTop < 8;
    };
    const observer = new ResizeObserver(() => {
      if (revealRef.current()) return;
      if (atEnd) el.scrollTop = el.scrollHeight;
    });
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", onScroll);
    };
  }, [cart.length > 0]);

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

  const removeItem = (id: string) => {
    const item = cart.find((i) => i.id === id);
    dispatch({ type: "remove", id });
    notify({ kind: "info", text: `${item?.name || "Produto"} removido`, undoable: true });
    if (id === selectedId) reset();
  };
  const remove = () => {
    if (selectedId) removeItem(selectedId);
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
        data-tq-scroller
        className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4"
        // Starts right below the floating header, so the top fade shows
        style={{ marginTop: "calc(env(safe-area-inset-top, 0px) + 92px)" }}
      >
        {cart.length > 0 ? (
          // Short lists rest at the bottom, right above the keypad
          <div className="mt-auto flex flex-col">
            <CartList
              items={cart}
              selectedId={selectedId}
              onSelect={select}
              onEdit={(id) => (id === selectedId ? setPadOpen(true) : select(id))}
              onRemove={removeItem}
            />
            <motion.div
              className="overflow-hidden"
              style={{ height: footerHeight, opacity: footerOpacity }}
              inert={!footerActive}
              aria-hidden={!footerActive}
            >
              <div ref={footer} className="flex flex-col pb-4">
                <p className="mx-1 mt-3 text-center text-sm text-fg-disabled">
                  Toque para editar · deslize para a esquerda para apagar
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
                <p className="mt-2 text-center text-xs text-fg-disabled">
                  A compra fica guardada no Histórico
                </p>
              </div>
            </motion.div>
          </div>
        ) : (
          <EmptyCart />
        )}
      </div>

      <Keypad
        openness={openness}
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
          if (next === null) return notify({ kind: "alert", text: TOO_LONG_JOKE });
          setPriceCents(next);
          const joke = priceJoke(priceCents, next);
          if (joke) notify({ kind: "info", text: joke });
        }}
        onErase={() => {
          primeStep();
          key();
          setPriceCents((cents) => eraseDigit(cents));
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
