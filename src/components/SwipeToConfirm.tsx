import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { Icon } from "./Icon";

type Props = {
  label: string;
  icon?: string;
  onConfirm: () => void;
  /** Called on a plain tap, to explain that it needs a slide. */
  onTap?: () => void;
};

const THUMB = 40;
const INSET = 4;

/** A destructive action confirmed by sliding the thumb to the end. */
export function SwipeToConfirm({ label, icon = "delete", onConfirm, onTap }: Props) {
  const track = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [range, setRange] = useState(200);
  const [active, setActive] = useState(false);
  const fill = useTransform(x, (v) => v + THUMB + INSET * 2);
  const labelOpacity = useTransform(x, [0, range * 0.6], [1, 0]);
  const fillOpacity = useTransform(x, [0, range * 0.3], [0, 0.35]);

  const measure = () => {
    const width = track.current?.clientWidth ?? 0;
    setRange(Math.max(1, width - THUMB - INSET * 2));
  };
  useLayoutEffect(() => {
    measure();
    const observer = new ResizeObserver(measure);
    if (track.current) observer.observe(track.current);
    return () => observer.disconnect();
  }, []);

  const reset = () => animate(x, 0, { type: "spring", stiffness: 500, damping: 40 });

  const step = (amount: number) => {
    const next = Math.min(range, Math.max(0, x.get() + range * amount));
    x.set(next);
    if (next >= range) {
      onConfirm();
      reset();
    }
  };

  return (
    <div
      ref={track}
      className="relative flex h-12 w-full max-w-[280px] items-center justify-center rounded-full border border-stroke select-none"
    >
      <motion.span
        aria-hidden
        className="absolute inset-y-0 left-0 rounded-full bg-destructive"
        style={{ width: fill, opacity: fillOpacity }}
      />
      <motion.span
        aria-hidden
        className="pl-10 text-sm text-fg-disabled"
        style={{ opacity: labelOpacity }}
      >
        {label} ›
      </motion.span>
      <motion.div
        role="slider"
        tabIndex={0}
        aria-label={`${label}: arraste até o fim para confirmar`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        drag="x"
        dragConstraints={{ left: 0, right: range }}
        dragElastic={0.02}
        dragMomentum={false}
        whileTap={{ scale: 1.5 }}
        whileDrag={{ scale: 1.5 }}
        style={{ x, width: THUMB, height: THUMB, left: INSET, touchAction: "none" }}
        className={`absolute top-1 flex cursor-grab items-center justify-center rounded-full transition-colors ${
          active ? "bg-destructive text-on-toast" : "bg-holo text-fg"
        }`}
        onDragStart={() => setActive(true)}
        onDragEnd={() => {
          setActive(false);
          if (x.get() >= range * 0.95) {
            if ("vibrate" in navigator) navigator.vibrate(30);
            onConfirm();
          }
          reset();
        }}
        onTap={() => {
          if (x.get() < 4) onTap?.();
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") step(0.25);
          else if (event.key === "ArrowLeft") step(-0.25);
          else return;
          event.preventDefault();
        }}
        onBlur={reset}
      >
        <Icon name={icon} size={20} />
      </motion.div>
    </div>
  );
}
