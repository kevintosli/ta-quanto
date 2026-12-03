import { animate, useMotionValue, useReducedMotion, type MotionValue } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { DragHandleProps } from "../ui/DragHandle";

/** Spring for a drawer settling at its final height: deliberately unhurried. */
const SETTLE = { type: "spring", stiffness: 160, damping: 22, mass: 1 } as const;
/** How far (px) or fast (px/s) a drag must go to open or close. */
const CLOSE_DISTANCE = 72;
const OPEN_DISTANCE = 32;
const FLING = 500;

type DrawerOptions = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Height of the drawer's content when open (px), as measured. */
  size: number;
  /** It can be pulled up to this much taller than its content (px). */
  maxExtra?: number;
  /** How much taller than its content it is now. */
  extra?: number;
  onExtraChange?: (extra: number) => void;
};

export type Drawer = {
  /** Visible height (px), live while the handle is dragged. */
  height: MotionValue<number>;
  /** Props for the handle that drags or toggles the drawer. */
  handle: Omit<DragHandleProps, "label">;
};

/**
 * A panel that opens and closes with a drag handle. Its height follows the
 * finger, so everything around it reshapes live; on release it springs
 * open or closed (dragging up opens, down closes). A tap toggles it.
 */
export function useDrawer({ open, onOpenChange, size, maxExtra = 0, extra = 0, onExtraChange }: DrawerOptions): Drawer {
  const reduce = useReducedMotion();
  const target = open ? size + extra : 0;
  const height = useMotionValue(target);
  const dragging = useRef(false);
  const from = useRef(0);
  const measured = useRef(size > 0);

  // The first measurement places the drawer without animating
  useLayoutEffect(() => {
    if (measured.current || size === 0) return;
    measured.current = true;
    height.jump(target);
  }, [size, target, height]);

  useEffect(() => {
    if (dragging.current || height.get() === target) return;
    const run = animate(height, target, reduce ? { duration: 0 } : SETTLE);
    return () => run.stop();
  }, [target, height, reduce]);

  const settle = (to: number) => animate(height, to, reduce ? { duration: 0 } : SETTLE);

  return {
    height,
    handle: {
      expanded: open,
      onToggle: () => onOpenChange(!open),
      onDragStart: () => {
        dragging.current = true;
        height.stop();
        from.current = height.get();
      },
      onDrag: (dy) => {
        let h = from.current - dy;
        const max = size + maxExtra;
        if (h > max) h = max + (h - max) * 0.2; // resist past the tallest size
        height.set(Math.max(0, h));
      },
      onDragEnd: (dy, velocity) => {
        dragging.current = false;
        const wasOpen = from.current > 0;
        const opens = wasOpen
          ? !(dy > CLOSE_DISTANCE || velocity > FLING)
          : dy < -OPEN_DISTANCE || velocity < -FLING;
        if (!opens) {
          settle(0);
          if (open) onOpenChange(false);
          return;
        }
        const nextExtra = Math.round(Math.min(maxExtra, Math.max(0, height.get() - size)));
        if (nextExtra !== extra) onExtraChange?.(nextExtra);
        settle(size + nextExtra);
        if (!open) onOpenChange(true);
      },
    },
  };
}

/** Natural height of an element (px), kept up to date as it changes. */
export function useElementHeight<T extends HTMLElement>() {
  // A callback ref: the element may mount later than the hook (the finish
  // bar only shows once the cart has products), and must be measured then.
  const [el, setEl] = useState<T | null>(null);
  const [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    if (!el) return;
    const measure = () => setHeight(el.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [el]);
  return [setEl, height] as const;
}
