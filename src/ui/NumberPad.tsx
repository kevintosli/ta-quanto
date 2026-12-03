import type { ReactNode } from "react";
import { pressHandlers, useHoldToRepeat, useNoMagnifier } from "../hooks/usePress";
import { Key, type KeyTone } from "./Key";
import { card, cardShape } from "./surface";

/** One key of a pad layout. */
export type PadKey = {
  id: string;
  content: ReactNode;
  /** For screen readers, when the content is not text. */
  label?: string;
  tone?: KeyTone;
  /**
   * When it acts: "instant" on touch (digits), "repeat" on touch and again
   * while held (backspace), "tap" on release (everything else).
   */
  trigger?: "instant" | "repeat" | "tap";
  onPress?: () => void;
  /** For "repeat": whether there is still something to repeat. */
  canRepeat?: () => boolean;
};

/** Rows of three keys, top to bottom. */
export type PadLayout = readonly (readonly [PadKey, PadKey, PadKey])[];

const noop = () => {};

function PadButton({ k }: { k: PadKey }) {
  const action = k.onPress ?? noop;
  const repeat = useHoldToRepeat(action, k.canRepeat ?? (() => false));
  const trigger = k.trigger ?? "tap";
  const handlers =
    trigger === "repeat" ? repeat : trigger === "instant" ? pressHandlers(action) : { onClick: action };
  return (
    <Key
      tone={k.tone}
      aria-label={k.label}
      title={k.label}
      data-tq-instant={trigger === "tap" ? undefined : ""}
      aria-disabled={!k.onPress || undefined}
      tabIndex={k.onPress ? 0 : -1}
      {...handlers}
    >
      {k.content}
    </Key>
  );
}

/**
 * The 3-column key grid. What each key does comes from the layout, so the
 * same pad types prices, quantities or offers quantity presets.
 */
export function NumberPad({ layout, label }: { layout: PadLayout; label: string }) {
  const ref = useNoMagnifier<HTMLElement>();
  return (
    <tq-number-pad
      ref={ref}
      role="group"
      aria-label={label}
      className={`grid min-h-0 flex-1 auto-rows-fr grid-cols-3 gap-2 ${card} ${cardShape.keys}`}
    >
      {layout.flat().map((k) => (
        <PadButton key={k.id} k={k} />
      ))}
    </tq-number-pad>
  );
}
