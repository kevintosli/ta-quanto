import { Button } from "@animate-ui/react/primitives/buttons/button";
import {
  animate,
  AnimatePresence,
  motion,
  type MotionValue,
  useMotionValueEvent,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent } from "react";
import { formatAmount } from "../lib/money";
import { Icon } from "./Icon";
import { QuantityDrum } from "./QuantityDrum";

type Props = {
  /**
   * How open the number pad is, 0 (closed) to 1 (normal size), live while
   * the handle is dragged; the screen above reshapes itself with it. Kept
   * at 1 while the phone keyboard is up.
   */
  openness?: MotionValue<number>;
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

/** Spring for the pad settling at its final height: deliberately unhurried. */
const SETTLE = { type: "spring", stiffness: 160, damping: 22, mass: 1 } as const;

/** Extra height the pad can be pulled to, above its normal size. */
const MAX_EXTRA = 72;
const EXTRA_KEY = "ta_quanto_pad_extra";

function readExtra() {
  try {
    const value = Number(localStorage.getItem(EXTRA_KEY));
    return Number.isFinite(value) ? Math.min(MAX_EXTRA, Math.max(0, value)) : 0;
  } catch {
    return 0;
  }
}

function saveExtra(value: number) {
  try {
    localStorage.setItem(EXTRA_KEY, String(Math.round(value)));
  } catch {
    // storage blocked: the pad just keeps its size for this visit
  }
}

type HandleProps = {
  open: boolean;
  onOpen: (open: boolean) => void;
  /** The finger started dragging the handle. */
  onDragStart: () => void;
  /** Finger travel since the press (positive = down). */
  onDrag: (dy: number) => void;
  /** The finger lifted after a drag, with its speed (px/s, positive = down). */
  onDragEnd: (dy: number, velocity: number) => void;
};

/**
 * Drag handle of the keypad drawer. It reacts as soon as it is touched; the
 * pad's height then follows the finger, so the whole screen moves with it.
 * A plain tap toggles the pad.
 */
function Handle({ open, onOpen, onDragStart, onDrag, onDragEnd }: HandleProps) {
  const press = useRef<{ y: number; lastY: number; lastT: number } | null>(null);
  const dragged = useRef(false);
  const [pressed, setPressed] = useState(false);

  const end = (event: PointerEvent<HTMLButtonElement>, cancelled = false) => {
    const p = press.current;
    if (!p) return;
    press.current = null;
    setPressed(false);
    if (!dragged.current) return; // a tap: the click toggles
    const dy = event.clientY - p.y;
    const dt = Math.max(1, event.timeStamp - p.lastT);
    const velocity = cancelled ? 0 : ((event.clientY - p.lastY) / dt) * 1000;
    onDragEnd(dy, velocity);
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
        press.current = { y: e.clientY, lastY: e.clientY, lastT: e.timeStamp };
        dragged.current = false;
        setPressed(true);
      }}
      onPointerMove={(e) => {
        const p = press.current;
        if (!p) return;
        const dy = e.clientY - p.y;
        if (!dragged.current && Math.abs(dy) > 4) {
          dragged.current = true;
          onDragStart();
        }
        // Remember a recent point to measure the speed on release
        if (e.timeStamp - p.lastT > 40) {
          p.lastY = e.clientY;
          p.lastT = e.timeStamp;
        }
        if (dragged.current) onDrag(dy);
      }}
      onPointerUp={(e) => end(e)}
      onPointerCancel={(e) => end(e, true)}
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
  const reduce = useReducedMotion();
  const empty = priceCents === 0;
  // iOS shows its text magnifier when a key is held (backspace repeat!)
  // unless the touch itself is cancelled. Keys that act on pointerdown
  // (digits, ·, backspace) don't need the click it would produce.
  const keysRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = keysRef.current;
    if (!el) return;
    const stop = (event: TouchEvent) => {
      if ((event.target as HTMLElement).closest("[data-tq-instant]")) event.preventDefault();
    };
    el.addEventListener("touchstart", stop, { passive: false });
    return () => el.removeEventListener("touchstart", stop);
  }, []);
  // The latest price, for the backspace repeat to know when to stop
  const price = useRef(priceCents);
  price.current = priceCents;
  const erase = useHold(props.onErase, () => price.current > 0);

  // The pad's height follows the handle: dragging it resizes the pad, so
  // the whole screen above moves with the finger. It can be pulled a bit
  // taller than normal (taller keys); that size is kept on this device.
  const [keyH] = useState(() => (window.matchMedia?.("(max-height: 640px)").matches ? 40 : 48));
  // 16px gap above the pad + 12px padding + 4 rows of keys + 3 gaps + 12px
  const baseH = 16 + 12 + 4 * keyH + 3 * 8 + 12;
  const [extra, setExtra] = useState(readExtra);
  const openH = baseH + extra;
  const shown = padOpen && !typing;
  const padH = useMotionValue(shown ? openH : 0);
  const { openness } = props;
  const report = (h: number) => openness?.set(typing ? 1 : Math.min(1, Math.max(0, h / baseH)));
  useMotionValueEvent(padH, "change", report);
  useEffect(() => report(padH.get()));
  const dragging = useRef(false);
  const dragFrom = useRef(0);
  // When the phone keyboard opens or closes (typing a name), the number pad
  // hides or comes back at once, before paint: animating it while the
  // keyboard slides made the screen jump and flashed the list footer.
  const wasTyping = useRef(typing);
  useLayoutEffect(() => {
    if (wasTyping.current === typing) return;
    wasTyping.current = typing;
    padH.jump(shown ? openH : 0);
  }, [typing, shown, openH, padH]);
  useEffect(() => {
    if (dragging.current || padH.get() === (shown ? openH : 0)) return;
    const run = animate(padH, shown ? openH : 0, reduce ? { duration: 0 } : SETTLE);
    return () => run.stop();
  }, [shown, openH, padH, reduce]);
  // Below its normal size the pad is clipped (keys keep their size);
  // above it, the keys grow taller
  const fullH = useTransform(padH, (h) => Math.max(h, baseH));
  const padFade = useTransform(padH, [0, baseH * 0.6], [0, 1]);
  const padClip = useTransform(padH, (h) => (h >= baseH - 0.5 ? "visible" : "hidden"));

  const dragStart = () => {
    dragging.current = true;
    padH.stop();
    dragFrom.current = padH.get();
  };
  const drag = (dy: number) => {
    let h = dragFrom.current - dy;
    const max = baseH + MAX_EXTRA;
    if (h > max) h = max + (h - max) * 0.2; // resist past the tallest size
    padH.set(Math.max(0, h));
  };
  const dragEnd = (dy: number, velocity: number) => {
    dragging.current = false;
    const h = padH.get();
    const wasOpen = dragFrom.current > 0;
    const open = wasOpen ? !(dy > 72 || velocity > 500) : dy < -32 || velocity < -500;
    if (!open) {
      animate(padH, 0, SETTLE);
      if (padOpen) props.onPadOpen(false);
      return;
    }
    const next = Math.round(Math.min(MAX_EXTRA, Math.max(0, h - baseH)));
    setExtra(next);
    saveExtra(next);
    animate(padH, baseH + next, SETTLE);
    if (!padOpen) props.onPadOpen(true);
  };

  return (
    <div
      className={`relative flex shrink-0 flex-col ${locked ? "z-[1000]" : "z-10"}`}
      // While naming a product the phone keyboard covers the home indicator,
      // so the field sits right on top of it, with no safe-area gap
      // Otherwise right above the home indicator (closer to the edge on iOS 26+)
      style={{ paddingBottom: typing ? "8px" : "var(--tq-bottom)" }}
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
          onDragStart={dragStart}
          onDrag={drag}
          onDragEnd={dragEnd}
        />
      )}

      <div className="flex flex-col px-4">
        {/*
          What the product will cost with this quantity, right above the
          price; follows the quantity drum live (above its dimmed backdrop)
        */}
        <AnimatePresence initial={false}>
          {units > 1 && !empty && !typing && (
            <motion.div
              key="total"
              className="relative z-[2] overflow-hidden"
              initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
              animate={reduce ? { opacity: 1 } : { height: "auto", opacity: 1 }}
              exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 40 }}
            >
              <p
                className="tabular flex items-baseline justify-end gap-1.5 px-6 pb-2 text-sm whitespace-nowrap text-fg-secondary"
                aria-live="polite"
              >
                <span>
                  {units} × R$ {formatAmount(priceCents)}
                </span>
                <span>=</span>
                <span className="text-base font-semibold text-fg">R$ {formatAmount(priceCents * units)}</span>
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* product · price · ✓, as one segmented control */}
        <div className="flex items-center gap-1 px-2">
          <Button
            type="button"
            tapScale={1.5}
            className="relative flex size-14 shrink-0 items-center justify-center rounded-l-3xl rounded-r-lg bg-raised text-fg active:z-30"
            aria-label="Digitar o produto"
            title="Digitar o produto"
            onClick={() => input.current?.focus({ preventScroll: true })}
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
              // The real input sits, invisible, at the very top of the screen,
              // and the field below shows what's typed. A focused input near
              // the bottom makes iOS pan the whole page up to show it above
              // the keyboard while the app is resizing to the space left:
              // the screen jumped up and down. At the top there's nothing to
              // pan. (Also no magnifier when the price field is held.)
              className="pointer-events-none fixed top-0 left-0 size-px opacity-0 select-none"
            />
            {typing && (
              <div
                className="flex h-12 min-w-0 flex-1 items-center px-2 text-base leading-relaxed"
                onPointerDown={(e) => {
                  e.preventDefault(); // keep the keyboard up
                  input.current?.focus({ preventScroll: true });
                }}
                aria-hidden
              >
                {name ? (
                  <>
                    <span className="min-w-0 truncate whitespace-pre text-fg">{name}</span>
                    <span className="tq-caret ml-px h-[22px] w-[2px] shrink-0 rounded-full bg-brand" />
                  </>
                ) : (
                  <>
                    <span className="tq-caret mr-px h-[22px] w-[2px] shrink-0 rounded-full bg-brand" />
                    <span className="min-w-0 truncate text-fg-disabled">Produto (opcional)</span>
                  </>
                )}
              </div>
            )}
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
              <Icon name="dot" size={24} />
            ) : (
              <Icon name="check" grade={150} />
            )}
          </Button>
        </div>

        {/* Number pad, hidden while the phone keyboard is open */}
        <motion.div
          style={{ height: padH, overflow: padClip, opacity: padFade }}
          inert={!shown}
          aria-hidden={!shown}
        >
          <motion.div className="flex flex-col pt-4" style={{ height: fullH }}>
            <div className="min-h-0 flex-1 p-3">
                <div
                  ref={keysRef}
                  className="grid h-full grid-cols-[repeat(3,minmax(0,1fr))_48px] grid-rows-[repeat(4,minmax(0,1fr))] gap-2"
                >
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
                      data-tq-instant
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
                    <span aria-hidden data-tq-instant className={`${key} text-fg-disabled`}>
                      <Icon name="dot" size={28} />
                    </span>
                  )}
                  <button type="button" className={`${key} font-digits text-xl text-fg`} data-tq-instant {...onPress(() => props.onDigit(0))}>
                    0
                  </button>
                  <button
                    type="button"
                    className={`${key} ${empty ? "text-fg-disabled" : "text-fg"}`}
                    aria-label="Apagar último dígito"
                    title="Apagar último dígito"
                    data-tq-instant
                    {...erase}
                  >
                    <Icon name="backspace" />
                  </button>
                </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
