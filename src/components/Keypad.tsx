import { Button } from "@animate-ui/react/primitives/buttons/button";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { formatAmount } from "../lib/money";
import { Icon } from "./Icon";
import { QuantityDrum } from "./QuantityDrum";

type Props = {
  editing: boolean;
  name: string;
  onName: (name: string) => void;
  priceCents: number;
  units: number;
  onUnits: (units: number) => void;
  onDigit: (digit: number) => void;
  onErase: () => void;
  /** Number pad shown (the handle and the price open or close it). */
  padOpen: boolean;
  onPadOpen: (open: boolean) => void;
  onConfirm: () => void;
  onDelete: () => void;
  /** The phone keyboard is open for the name: hide the number pad. */
  typing: boolean;
  onTyping: (typing: boolean) => void;
  onUnitsLimit: (which: "min" | "max") => void;
  onStep: () => void;
  onPrime: () => void;
};

/**
 * Number keys act the moment the finger touches the screen, not when it
 * lifts. Keyboard and screen-reader activation still come through click,
 * which those send with detail === 0 (a pointer click has detail ≥ 1).
 */
function onPress(action: () => void) {
  return {
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0) return;
      event.preventDefault(); // no focus ring or delayed emulated click
      action();
    },
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      if (event.detail === 0) action();
    },
  };
}

const key =
  "flex touch-manipulation items-center justify-center rounded-full transition-colors duration-100 active:bg-holo active:duration-0";

/** Drag handle of the keypad drawer: tap or swipe to open/close the pad. */
function Handle({ open, onOpen }: { open: boolean; onOpen: (open: boolean) => void }) {
  const start = useRef<number | null>(null);
  const moved = useRef(false);
  return (
    <button
      type="button"
      aria-label={open ? "Fechar teclado numérico" : "Abrir teclado numérico"}
      aria-expanded={open}
      className="flex h-[39px] w-full shrink-0 touch-none items-center justify-center"
      onPointerDown={(e) => {
        start.current = e.clientY;
        moved.current = false;
      }}
      onPointerMove={(e) => {
        if (start.current === null || moved.current) return;
        const dy = e.clientY - start.current;
        if (Math.abs(dy) < 16) return;
        moved.current = true;
        onOpen(dy < 0);
      }}
      onPointerUp={() => (start.current = null)}
      onPointerCancel={() => (start.current = null)}
      onClick={() => {
        if (!moved.current) onOpen(!open);
        moved.current = false;
      }}
    >
      <span className="h-[7px] w-18 rounded-full bg-raised" />
    </button>
  );
}

export function Keypad(props: Props) {
  const { editing, name, priceCents, units, typing, padOpen } = props;
  const input = useRef<HTMLInputElement>(null);
  const [locked, setLocked] = useState(false);
  // Clip only during the show/hide animation
  const [padMoving, setPadMoving] = useState(false);
  const reduce = useReducedMotion();
  const empty = priceCents === 0;

  return (
    <div
      className={`relative flex shrink-0 flex-col ${locked ? "z-[1000]" : "z-10"}`}
      style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 16px)" }}
    >
      {/* While the quantity is dragged, nothing else can be touched */}
      <AnimatePresence>
        {locked && (
          <motion.div
            aria-hidden
            className="fixed inset-0 z-[1] touch-none bg-scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onPointerDown={(e) => e.preventDefault()}
          />
        )}
      </AnimatePresence>

      {!typing && <Handle open={padOpen} onOpen={props.onPadOpen} />}

      <div className="flex flex-col gap-4 px-4">
        {/* product · price · ✓, as one segmented control */}
        <div className="flex items-center gap-1 px-2">
          <Button
            type="button"
            tapScale={0.94}
            className="flex size-14 shrink-0 items-center justify-center rounded-l-3xl rounded-r-lg bg-raised text-fg"
            aria-label="Digitar o produto"
            title="Digitar o produto"
            onClick={() => input.current?.focus()}
          >
            <Icon name="keyboard" grade={150} />
          </Button>

          <div className="relative flex h-14 min-w-0 flex-1 items-center rounded-lg bg-raised p-1">
            {/*
              No <form>, and no "name" in id/label: Safari uses those clues to
              offer AutoFill (contacts, addresses) and ignores a plain
              autocomplete="off". Enter is handled on the field itself.
            */}
            <input
              ref={input}
              id="tq-item"
              name="tq-item"
              type="text"
              inputMode="text"
              value={name}
              placeholder="Nome do produto (opcional)"
              onChange={(e) => props.onName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  input.current?.blur();
                }
              }}
              onFocus={() => props.onTyping(true)}
              onBlur={() => {
                props.onName(name.trim());
                props.onTyping(false);
              }}
              aria-label="Produto (opcional)"
              enterKeyHint="done"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="sentences"
              spellCheck={false}
              data-1p-ignore=""
              data-lpignore="true"
              data-form-type="other"
              className={
                typing
                  ? "h-12 min-w-0 flex-1 bg-transparent px-2 text-base leading-relaxed text-fg outline-none placeholder:text-fg-disabled"
                  : "pointer-events-none absolute inset-0 opacity-0"
              }
            />
            {!typing && (
              <button
                type="button"
                tabIndex={padOpen ? -1 : 0}
                aria-label={`${name ? `${name}, ` : ""}preço R$ ${formatAmount(priceCents)}${padOpen ? "" : ". Toque para digitar"}`}
                onClick={() => props.onPadOpen(true)}
                className="flex h-12 min-w-0 flex-1 items-center justify-between gap-2 text-base leading-relaxed"
                aria-live="polite"
              >
                <span className={`min-w-0 truncate px-2 ${name ? "text-fg-secondary" : "text-fg-disabled"}`}>
                  {name || "R$"}
                </span>
                <span className={`tabular flex shrink-0 items-center px-4 whitespace-nowrap ${empty ? "text-fg-disabled" : "text-fg"}`}>
                  {name && <span className="mr-1">R$</span>}
                  {formatAmount(priceCents)}
                  {padOpen && <span aria-hidden className="tq-caret ml-px h-[26px] w-[3px] rounded-full bg-brand" />}
                </span>
              </button>
            )}
          </div>

          {/*
            Off (a dim dot) until there is a price; then lime with a dark ✓.
            Still tappable while off, to say a price is missing.
          */}
          <Button
            type="button"
            tapScale={0.94}
            className={`flex size-14 shrink-0 items-center justify-center rounded-l-lg rounded-r-3xl transition-colors duration-150 ${
              empty ? "bg-raised text-fg-disabled" : "bg-brand text-[#09090b]"
            }`}
            aria-label={editing ? "Salvar alterações" : "Adicionar ao carrinho"}
            aria-disabled={empty}
            title={editing ? "Salvar alterações" : "Adicionar ao carrinho"}
            onClick={props.onConfirm}
          >
            {empty ? (
              <span aria-hidden className="font-digits text-xl">·</span>
            ) : (
              <Icon name="check" grade={150} />
            )}
          </Button>
        </div>

        {/* Number pad, hidden while the phone keyboard is open */}
        <AnimatePresence initial={false}>
          {padOpen && !typing && (
            <motion.div
              key="pad"
              initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 40 }}
              onAnimationStart={() => setPadMoving(true)}
              onAnimationComplete={() => setPadMoving(false)}
              style={{ overflow: padMoving ? "hidden" : "visible" }}
            >
              <div className="p-3">
                <div className="grid grid-cols-[repeat(3,minmax(0,1fr))_48px] grid-rows-[repeat(4,var(--key-h))] gap-2 [--key-h:48px] [@media(max-height:640px)]:[--key-h:40px]">
                  <QuantityDrum
                    value={units}
                    onChange={props.onUnits}
                    onDragging={setLocked}
                    onLimit={props.onUnitsLimit}
                    onStep={props.onStep}
                    onPrime={props.onPrime}
                  />
                  {[7, 8, 9, 4, 5, 6, 1, 2, 3].map((digit) => (
                    <button
                      key={digit}
                      type="button"
                      className={`${key} font-digits text-xl text-fg`}
                      {...onPress(() => props.onDigit(digit))}
                    >
                      {digit}
                    </button>
                  ))}
                  {editing ? (
                    <button
                      type="button"
                      className={`${key} text-destructive`}
                      aria-label="Remover produto do carrinho"
                      title="Remover produto do carrinho"
                      onClick={props.onDelete}
                    >
                      <Icon name="delete" />
                    </button>
                  ) : (
                    <span aria-hidden className={`${key} font-digits text-xl text-fg-disabled`}>
                      ·
                    </span>
                  )}
                  <button type="button" className={`${key} font-digits text-xl text-fg`} {...onPress(() => props.onDigit(0))}>
                    0
                  </button>
                  <button
                    type="button"
                    className={`${key} ${empty ? "text-fg-disabled" : "text-fg"}`}
                    aria-label="Apagar último dígito"
                    title="Apagar último dígito"
                    {...onPress(props.onErase)}
                  >
                    <Icon name="backspace" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
