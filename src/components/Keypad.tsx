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
  onClose: () => void;
  /** Number pad shown (✕ closes it; the pad button or the price opens it). */
  padOpen: boolean;
  onOpenPad: () => void;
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

// Frosted glass, like iOS: the list shows through, blurred
const glass = "bg-glass shadow-tq backdrop-blur-xl backdrop-saturate-150";
const roundButton = `flex size-14 shrink-0 items-center justify-center rounded-full text-fg ${glass}`;
const key =
  "flex touch-manipulation items-center justify-center rounded-full transition-colors duration-100 active:bg-holo active:duration-0";

export function Keypad(props: Props) {
  const { editing, name, priceCents, units, typing, padOpen } = props;
  const input = useRef<HTMLInputElement>(null);
  const [locked, setLocked] = useState(false);
  // Clip only during the show/hide animation, so the card shadow isn't cut
  const [padMoving, setPadMoving] = useState(false);
  const reduce = useReducedMotion();

  return (
    <div
      className={`relative flex shrink-0 flex-col gap-4 px-6 pt-2 ${locked ? "z-[1000]" : "z-10"}`}
      style={{ paddingBottom: 12 }}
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

      {/* ✕ · product field · ✓ */}
      <div className="flex items-center gap-3 px-2">
        <Button
          type="button"
          tapScale={0.92}
          className={roundButton}
          aria-label={padOpen ? "Fechar teclado numérico" : "Abrir teclado numérico"}
          aria-expanded={padOpen}
          title={padOpen ? "Fechar teclado" : "Abrir teclado"}
          onClick={padOpen ? props.onClose : props.onOpenPad}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={padOpen ? "close" : "dialpad"}
              className="flex"
              initial={reduce ? { opacity: 0 } : { opacity: 0, rotate: -90, scale: 0.6 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, rotate: 90, scale: 0.6 }}
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
            >
              <Icon name={padOpen ? "close" : "dialpad"} grade={150} />
            </motion.span>
          </AnimatePresence>
        </Button>

        <div className={`flex min-w-0 flex-1 items-center gap-1 rounded-[44px] p-1 ${glass}`}>
          <button
            type="button"
            className="flex size-12 shrink-0 items-center justify-center rounded-full text-fg active:bg-holo"
            aria-label="Digitar o produto"
            title="Digitar o produto"
            onClick={() => input.current?.focus()}
          >
            <Icon name="keyboard" grade={-50} />
          </button>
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
            className="min-w-0 flex-1 truncate bg-transparent text-base leading-relaxed text-fg outline-none"
          />
          <button
            type="button"
            tabIndex={padOpen ? -1 : 0}
            aria-label={`Preço R$ ${formatAmount(priceCents)}${padOpen ? "" : ". Toque para digitar"}`}
            onClick={props.onOpenPad}
            className={`tabular flex h-12 shrink-0 items-center gap-1 rounded-full px-2 text-base leading-relaxed whitespace-nowrap ${
              priceCents === 0 ? "text-fg-disabled" : "text-fg"
            }`}
            aria-live="polite"
          >
            <span>R$</span>
            <span>{formatAmount(priceCents)}</span>
          </button>
        </div>

        <Button
          type="button"
          tapScale={0.92}
          className={roundButton}
          aria-label={editing ? "Salvar alterações" : "Adicionar ao carrinho"}
          title={editing ? "Salvar alterações" : "Adicionar ao carrinho"}
          onClick={props.onConfirm}
        >
          <Icon name="check" grade={150} />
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
            <div className={`rounded-[44px] p-3 ${glass}`}>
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
                  className={`${key} ${priceCents === 0 ? "text-fg-disabled" : "text-fg"}`}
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
  );
}
