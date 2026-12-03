import { motion, useTransform } from "motion/react";
import { useState } from "react";
import { useDrawer, useElementHeight } from "../../hooks/useDrawer";
import { repository } from "../../state/AppRepository";
import { DragHandle } from "../../ui/DragHandle";
import { NumberPad } from "../../ui/NumberPad";
import { FinishBar } from "./FinishBar";
import { OpenPadBar } from "./OpenPadBar";
import { PAD_LABELS, padLayout } from "./padLayouts";
import type { CartEntry } from "./useCartEntry";

/** It can be pulled this much taller than normal (taller keys). */
const MAX_EXTRA = 72;
const GAP = 12;

/** Key height (Figma: 72px), shorter on small phones. */
const keyHeight = () => {
  const h = window.innerHeight;
  return h < 700 ? 52 : h < 800 ? 60 : 72;
};

/**
 * The calculator, under the cart, in a drawer whose handle resizes it live
 * (the cart above reshapes with it). Closed, it offers to finish the
 * purchase instead. While the phone's keyboard is up for the name, the
 * calculator steps aside.
 */
export function Keyboard({ entry }: { entry: CartEntry }) {
  const { typingName } = entry;
  const [size] = useState(() => 4 * keyHeight() + 3 * GAP);
  const [extra, setExtra] = useState(() => Math.min(MAX_EXTRA, Math.max(0, repository.loadPadExtra())));
  const drawer = useDrawer({
    open: entry.keyboardOpen,
    onOpenChange: entry.setKeyboardOpen,
    size,
    maxExtra: MAX_EXTRA,
    extra,
    onExtraChange: (next) => {
      setExtra(next);
      repository.savePadExtra(next);
    },
  });

  // The bottom safe area (--tq-bottom) is inside the pad's box and the
  // bar's below it, so as the pad closes its keys slide out through the
  // bottom edge of the screen instead of being cut above it
  const [bottomRef, bottom] = useElementHeight<HTMLDivElement>();
  const boxH = useTransform(drawer.height, (h) => h + bottom * Math.min(1, h / size));
  // Below its normal size the pad is clipped (keys keep their size);
  // above it, the keys grow taller
  const contentH = useTransform(drawer.height, (h) => Math.max(h, size) + bottom);
  const clip = useTransform(drawer.height, (h) => (h >= size - 0.5 ? "visible" : "hidden"));
  const padOpacity = useTransform(drawer.height, [0, size * 0.6], [0, 1]);

  // Closed, a bar takes the pad's place, growing in as it closes: slide to
  // finish the purchase, or (nothing to finish) tap or pull to type. Either
  // way the handle stays well above the phone's home bar.
  const [bar, barH] = useElementHeight<HTMLDivElement>();
  const barHeight = useTransform(drawer.height, (h) => (1 - Math.min(1, h / size)) * barH);
  const barOpacity = useTransform(drawer.height, [0, size * 0.6], [1, 0]);
  return (
    <tq-keyboard className="relative z-10 flex shrink-0 flex-col">
      {/* Measures --tq-bottom in px for the boxes below */}
      <div ref={bottomRef} aria-hidden className="pointer-events-none invisible absolute w-0" style={{ height: "var(--tq-bottom)" }} />
      {!typingName && <DragHandle label="teclado numérico" {...drawer.handle} />}

      {!typingName && (
        <motion.div
          className="px-4"
          style={{ height: boxH, overflow: clip, opacity: padOpacity }}
          inert={!entry.keyboardOpen}
        >
          <motion.div className="flex flex-col" style={{ height: contentH, paddingBottom: "var(--tq-bottom)" }}>
            <NumberPad layout={padLayout(entry)} label={PAD_LABELS[entry.mode]} />
          </motion.div>
        </motion.div>
      )}

      {!typingName && (
        <motion.div
          className="overflow-hidden"
          style={{ height: barHeight, opacity: barOpacity }}
          inert={entry.keyboardOpen}
          aria-hidden={entry.keyboardOpen}
        >
          <div ref={bar} style={{ paddingBottom: "var(--tq-bottom)" }}>
            {entry.cart.length > 0 ? (
              <FinishBar onFinish={entry.finish} onTap={entry.explainFinish} />
            ) : (
              <OpenPadBar {...drawer.handle} />
            )}
          </div>
        </motion.div>
      )}
    </tq-keyboard>
  );
}
