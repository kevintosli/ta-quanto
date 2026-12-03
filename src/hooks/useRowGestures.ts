import { animate } from "motion/react";
import { useEffect, useRef, type PointerEvent } from "react";
import { useStore } from "../state/store";

/** How long a finger must stay on a row to open its menu. */
const HOLD_MS = 450;
/** Moving more than this means scrolling, not holding. */
const HOLD_SLOP = 8;
/** Swipe left past this share of the row (or fling) to delete it. */
const SWIPE_DELETE = 0.35;
const SWIPE_FLING = -700; // px/s
const SNAP_BACK = { type: "spring", stiffness: 520, damping: 40 } as const;

type RowPointer = PointerEvent<HTMLButtonElement>;

/** A swipe in progress, painted by hand (see paint). */
class Swipe {
  dx = 0;
  active = false;
  armed = false;
  velocity = 0;
  private lastX: number;
  private lastT: number;
  /** The red strip revealed behind the row ([data-tq-swipe]). */
  private readonly strip: HTMLElement | null;

  constructor(
    readonly el: HTMLButtonElement,
    readonly x: number,
    readonly y: number,
    t: number,
    /** Reached the delete threshold: the step sound and its vibration. */
    private readonly onArmed: () => void
  ) {
    this.lastX = x;
    this.lastT = t;
    this.strip = el.parentElement?.querySelector<HTMLElement>("[data-tq-swipe]") ?? null;
  }

  /**
   * Move the row with the CSS `translate` property (apart from the
   * transforms other animations use) and size the strip to the gap. Plain
   * numbers, not element animations, so Safari never keeps a stale strip.
   */
  paint(dx: number) {
    this.dx = dx;
    this.el.style.translate = dx < -0.5 ? `${dx}px 0` : "";
    if (!this.strip) return;
    this.strip.style.display = dx < -0.5 ? "flex" : "none";
    this.strip.style.width = `${Math.max(0, -dx)}px`;
  }

  track(clientX: number, t: number) {
    this.paint(Math.min(0, clientX - this.x));
    this.arm(-this.dx > this.el.offsetWidth * SWIPE_DELETE);
    const dt = t - this.lastT;
    if (dt > 30) {
      this.velocity = ((clientX - this.lastX) / dt) * 1000;
      this.lastX = clientX;
      this.lastT = t;
    }
  }

  /** Past the threshold the trash icon grows and the phone ticks. */
  arm(armed: boolean) {
    if (armed === this.armed) return;
    this.armed = armed;
    const icon = this.strip?.firstElementChild as HTMLElement | null;
    if (icon) icon.style.scale = armed ? "1.3" : "";
    if (armed) this.onArmed();
  }

  shouldDelete(clientX: number) {
    return this.armed || (this.velocity < SWIPE_FLING && clientX - this.x < -40);
  }

  snapBack() {
    this.arm(false);
    animate(this.dx, 0, { ...SNAP_BACK, onUpdate: (dx) => this.paint(dx), onComplete: () => this.paint(0) });
  }

  /** The row slides out and its space closes. */
  async slideAway(reduce: boolean) {
    const width = this.el.offsetWidth;
    await animate(this.dx, -width - 24, {
      duration: 0.18,
      ease: "easeIn",
      onUpdate: (dx) => {
        this.el.style.translate = `${dx}px 0`;
        if (this.strip) this.strip.style.width = `${Math.min(width, -dx)}px`;
      },
    });
    const box = this.el.parentElement;
    if (!box || reduce) return;
    const h = box.offsetHeight;
    box.style.overflow = "hidden";
    await animate(h, 0, {
      duration: 0.18,
      ease: "easeOut",
      onUpdate: (v) => {
        box.style.height = `${v}px`;
        box.style.opacity = String(v / h);
      },
    });
  }
}

type Options = {
  /** Swiped far enough to the left. */
  onSwipeDelete: (id: string) => void;
  /** Held still for a moment (optional). */
  onHold?: (id: string, rect: DOMRect) => void;
  /** Rows that can't be swiped (e.g. the product being edited). */
  canSwipe?: (id: string) => boolean;
  reduceMotion?: boolean;
};

/**
 * Touch gestures of list rows: swipe left to delete and press-and-hold for
 * a menu. Rows are SwipeableRow buttons; spread `bind(id)` on each and ask
 * `consumeClick()` in onClick whether the click ended a gesture instead.
 */
export function useRowGestures({ onSwipeDelete, onHold, canSwipe = () => true, reduceMotion = false }: Options) {
  const { feedback } = useStore();
  const hold = useRef<{ timer: number; x: number; y: number; fired: boolean } | null>(null);
  const swipe = useRef<Swipe | null>(null);
  const gestured = useRef(false);

  const cancelHold = () => {
    if (hold.current) window.clearTimeout(hold.current.timer);
  };
  useEffect(() => cancelHold, []);

  const bind = (id: string) => ({
    onPointerDown: (event: RowPointer) => {
      if (event.button !== 0) return;
      cancelHold();
      gestured.current = false;
      const el = event.currentTarget;
      swipe.current = canSwipe(id) ? new Swipe(el, event.clientX, event.clientY, event.timeStamp, () => feedback.play("step")) : null;
      if (!onHold) return;
      hold.current = {
        x: event.clientX,
        y: event.clientY,
        fired: false,
        timer: window.setTimeout(() => {
          if (!hold.current) return;
          hold.current.fired = true;
          gestured.current = true;
          feedback.play("step");
          onHold(id, el.getBoundingClientRect());
        }, HOLD_MS),
      };
    },
    onPointerMove: (event: RowPointer) => {
      const s = swipe.current;
      if (s && !s.active) {
        const dx = event.clientX - s.x;
        const dy = event.clientY - s.y;
        if (dx < -10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          // Sideways to the left: a swipe, not a hold or a tap
          s.active = true;
          cancelHold();
          event.currentTarget.setPointerCapture(event.pointerId);
        } else if (Math.abs(dy) > 10 || dx > 10) {
          swipe.current = null; // scrolling the list
        }
      }
      if (s?.active) return s.track(event.clientX, event.timeStamp);
      const h = hold.current;
      if (h && !h.fired && Math.hypot(event.clientX - h.x, event.clientY - h.y) > HOLD_SLOP) cancelHold();
    },
    onPointerUp: (event: RowPointer) => {
      cancelHold();
      const s = swipe.current;
      swipe.current = null;
      if (!s?.active) return;
      gestured.current = true;
      if (s.shouldDelete(event.clientX)) {
        feedback.play("erase");
        void s.slideAway(reduceMotion).then(() => onSwipeDelete(id));
      }
      else s.snapBack();
    },
    onPointerCancel: () => {
      cancelHold();
      const s = swipe.current;
      swipe.current = null;
      if (s?.active) s.snapBack();
    },
    onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
  });

  /** Whether the click that just came ended a swipe or a hold (not a tap). */
  const consumeClick = () => {
    const was = gestured.current;
    gestured.current = false;
    return was;
  };

  return { bind, consumeClick };
}
