import { motion, useTransform } from "motion/react";
import { useState } from "react";
import { useDrawer, useElementHeight } from "../../hooks/useDrawer";
import { repository } from "../../state/AppRepository";
import { DragHandle } from "../../ui/DragHandle";
import { NumberPad } from "../../ui/NumberPad";
import { FinishBar } from "./FinishBar";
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

  // Below its normal size the pad is clipped (keys keep their size);
  // above it, the keys grow taller
  const contentH = useTransform(drawer.height, (h) => Math.max(h, size));
  const clip = useTransform(drawer.height, (h) => (h >= size - 0.5 ? "visible" : "hidden"));
  const padOpacity = useTransform(drawer.height, [0, size * 0.6], [0, 1]);

  // The finish bar grows in as the pad closes
  const [finish, finishH] = useElementHeight<HTMLDivElement>();
  const finishHeight = useTransform(drawer.height, (h) => (1 - Math.min(1, h / size)) * finishH);
  const finishOpacity = useTransform(drawer.height, [0, size * 0.6], [1, 0]);
  return (
    <tq-keyboard
      className="relative z-10 flex shrink-0 flex-col"
      // While naming a product the phone keyboard covers the home indicator
      style={{ paddingBottom: typingName ? "0px" : "var(--tq-bottom)" }}
    >
      {!typingName && <DragHandle label="teclado numérico" {...drawer.handle} />}

      {!typingName && (
        <motion.div
          className="px-4"
          style={{ height: drawer.height, overflow: clip, opacity: padOpacity }}
          inert={!entry.keyboardOpen}
        >
          <motion.div className="flex flex-col" style={{ height: contentH }}>
            <NumberPad layout={padLayout(entry)} label={PAD_LABELS[entry.mode]} />
          </motion.div>
        </motion.div>
      )}

      {!typingName && entry.cart.length > 0 && (
        <motion.div
          className="overflow-hidden"
          style={{ height: finishHeight, opacity: finishOpacity }}
          inert={entry.keyboardOpen}
          aria-hidden={entry.keyboardOpen}
        >
          <div ref={finish}>
            <FinishBar onFinish={entry.finish} onTap={entry.explainFinish} />
          </div>
        </motion.div>
      )}
    </tq-keyboard>
  );
}
