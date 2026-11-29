import { Button } from "@animate-ui/react/primitives/buttons/button";
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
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
  // preventDefault on pointerdown also stops the browser's :active state,
  // so the pressed look (1.5×, see .tq-press) is set by hand
  const release = (event: PointerEvent<HTMLButtonElement>) => {
    delete event.currentTarget.dataset.pressed;
  };
  return {
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      if (event.button !== 0) return;
      event.preventDefault(); // no focus ring or delayed emulated click
      event.currentTarget.dataset.pressed = "";
      action();
    },
    onPointerUp: release,
    onPointerCancel: release,
    onPointerLeave: release,
    onClick: (event: MouseEvent<HTMLButtonElement>) => {
      if (event.detail === 0) action();
    },
  };
}

/** Backspace repeat, like a phone keyboard: first repeat, then faster. */
const REPEAT_DELAY = 450;
const REPEAT_EVERY = 90;
const REPEAT_FAST = 45;
const FAST_AFTER = 1000;

/**
 * Press-and-hold: acts at once, then again and again while the finger
 * stays down (and keeps going while `more()` says there is something left).
 */
function useHold(action: () => void, more: () => boolean) {
  const timer = useRef<number | undefined>(undefined);
  const latest = useRef({ action, more });
  latest.current = { action, more };
  const stop = () => window.clearTimeout(timer.current);
  useEffect(() => stop, []);

  const press = onPress(() => {
    stop();
    latest.current.action();
    const started = performance.now();
    const tick = () => {
      if (!latest.current.more()) return;
      latest.current.action();
      const fast = performance.now() - started > FAST_AFTER;
      timer.current = window.setTimeout(tick, fast ? REPEAT_FAST : REPEAT_EVERY);
    };
    timer.current = window.setTimeout(tick, REPEAT_DELAY);
  });
  const release = (handler: (e: PointerEvent<HTMLButtonElement>) => void) => (e: PointerEvent<HTMLButtonElement>) => {
    stop();
    handler(e);
  };
  return {
    ...press,
    onPointerUp: release(press.onPointerUp),
    onPointerCancel: release(press.onPointerCancel),
    onPointerLeave: release(press.onPointerLeave),
  };
}

const key =
  "tq-press flex touch-manipulation items-center justify-center rounded-full active:bg-holo data-[pressed]:bg-holo";

const SETTLE = { type: "spring", stiffness: 500, damping: 40 } as const;

type HandleProps = {
  open: boolean;
  onOpen: (open: boolean) => void;
  /** Finger travel since the press (positive = down), while dragging. */
  onDrag: (dy: number) => void;
  /** The drag ended without opening or closing: spring back. */
  onSettle: () => void;
};

/**
 * Drag handle of the keypad drawer. It reacts as soon as it is touched and
 * the pad follows the finger; on release it opens or closes depending on
 * how far or how fast it was pulled. A plain tap toggles it.
 */
function Handle({ open, onOpen, onDrag, onSettle }: HandleProps) {
  const press = useRef<{ y: number; t: number; lastY: number; lastT: number } | null>(null);
  const dragged = useRef(false);
  const [pressed, setPressed] = useState(false);

  const release = (event: PointerEvent<HTMLButtonElement>) => {
    const p = press.current;
    if (!p) return;
    press.current = null;
    setPressed(false);
    if (!dragged.current) return; // a tap: the click toggles
    const dy = event.clientY - p.y;
    const dt = Math.max(1, event.timeStamp - p.lastT);
    const velocity = ((event.clientY - p.lastY) / dt) * 1000; // px/s
    if (open && (dy > 72 || velocity > 500)) onOpen(false);
    else if (!open && (dy < -32 || velocity < -500)) onOpen(true);
    else onSettle();
  };

  return (
    <button
      type="button"
      aria-label={open ? "Fechar teclado numérico" : "Abrir teclado numérico"}
      aria-expanded={open}
      className="flex h-[39px] w-full shrink-0 touch-none items-center justify-center"
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        press.current = { y: e.clientY, t: e.timeStamp, lastY: e.clientY, lastT: e.timeStamp };
        dragged.current = false;
        setPressed(true);
      }}
      onPointerMove={(e) => {
        const p = press.current;
        if (!p) return;
        const dy = e.clientY - p.y;
        if (Math.abs(dy) > 4) dragged.current = true;
        // Remember a recent point to measure the speed on release
        if (e.timeStamp - p.lastT > 40) {
          p.lastY = e.clientY;
          p.lastT = e.timeStamp;
        }
        if (dragged.current) onDrag(dy);
      }}
      onPointerUp={release}
      onPointerCancel={() => {
        press.current = null;
        setPressed(false);
        if (dragged.current) onSettle();
        dragged.current = false;
      }}
      onClick={() => {
        if (dragged.current) {
          dragged.current = false;
          return;
        }
        onOpen(!open);
      }}
    >
      <span
        className={`h-[7px] w-18 rounded-full transition-all duration-150 ${
          pressed ? "scale-150 bg-fg-disabled" : "bg-raised"
        }`}
      />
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
  // The latest price, for the backspace repeat to know when to stop
  const price = useRef(priceCents);
  price.current = priceCents;
  const erase = useHold(props.onErase, () => price.current > 0);

  // Live response to the handle: the open pad follows the finger down and
  // fades; with the pad closed, the field row lifts a little (rubber band)
  const padY = useMotionValue(0);
  const padFade = useTransform(padY, [0, 200], [1, 0.15]);
  const liftY = useMotionValue(0);
  useEffect(() => {
    padY.set(0);
    liftY.set(0);
  }, [padOpen, padY, liftY]);

  return (
    <div
      className={`relative flex shrink-0 flex-col ${locked ? "z-[1000]" : "z-10"}`}
      // While naming a product the phone keyboard covers the home indicator,
      // so the field sits right on top of it, with no safe-area gap
      style={{ paddingBottom: typing ? "8px" : "calc(env(safe-area-inset-bottom, 0px) + 16px)" }}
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

      {!typing && (
        <Handle
          open={padOpen}
          onOpen={props.onPadOpen}
          onDrag={(dy) => {
            if (padOpen) padY.set(dy > 0 ? dy : dy * 0.2);
            else liftY.set(dy < 0 ? dy * 0.35 : 0);
          }}
          onSettle={() => {
            animate(padY, 0, SETTLE);
            animate(liftY, 0, SETTLE);
          }}
        />
      )}

      <div className="flex flex-col gap-4 px-4">
        {/* product · price · ✓, as one segmented control */}
        <motion.div className="flex items-center gap-1 px-2" style={{ y: liftY }}>
          <Button
            type="button"
            tapScale={1.5}
            className="relative flex size-14 shrink-0 items-center justify-center rounded-l-3xl rounded-r-lg bg-raised text-fg active:z-30"
            aria-label="Digitar o produto"
            title="Digitar o produto"
            onClick={() => input.current?.focus()}
          >
            <Icon name="keyboard" grade={150} />
          </Button>

          <div data-tq-field className="relative flex h-14 min-w-0 flex-1 items-center rounded-lg bg-raised p-1">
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
              // No "nome" here either: Safari would offer contact AutoFill
              placeholder="Produto (opcional)"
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
                <span className={`min-w-8 truncate px-2 ${name ? "text-fg-secondary" : "text-fg-disabled"}`}>
                  {name || "R$"}
                </span>
                <span className={`tabular flex min-w-0 shrink items-center justify-end overflow-hidden px-4 whitespace-nowrap ${empty ? "text-fg-disabled" : "text-fg"}`}>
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
            tapScale={1.5}
            className={`relative flex size-14 shrink-0 items-center justify-center rounded-l-lg rounded-r-3xl transition-colors duration-150 active:z-30 ${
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
        </motion.div>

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
              <motion.div className="p-3" style={{ y: padY, opacity: padFade }}>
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
                    {...erase}
                  >
                    <Icon name="backspace" />
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
