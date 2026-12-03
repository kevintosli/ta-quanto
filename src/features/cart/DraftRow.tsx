import { useRef } from "react";
import type { Draft } from "../../domain/Draft";
import { displayName } from "../../domain/Item";
import type { PadMode } from "./useCartEntry";

type Props = {
  draft: Draft;
  mode: PadMode;
  /** The number pad is showing (the price or quantity caret blinks). */
  padShown: boolean;
  typingName: boolean;
  onName: (name: string) => void;
  onTypingName: (typing: boolean) => void;
  onUnitsPress: () => void;
  onPricePress: () => void;
};

const Caret = () => <span aria-hidden className="tq-caret ml-1 h-6 w-0.5 shrink-0 rounded-full bg-brand" />;

/**
 * The product being typed, as the last line of the list (Figma "Item em
 * criação"): a raised pill in the same three columns as the rows above.
 * Each part is a button: the name opens the phone's keyboard, the quantity
 * and the price are typed on the calculator.
 */
export function DraftRow({ draft, mode, padShown, typingName, onName, onTypingName, onUnitsPress, onPricePress }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const focusName = () => input.current?.focus({ preventScroll: true });
  const quiet = !draft.isReady && draft.units === 1;
  const unitsActive = padShown && mode === "units";
  const priceActive = padShown && mode === "price" && !typingName;

  return (
    <tq-draft-row className="grid h-13 shrink-0 grid-cols-[minmax(0,1fr)_48px_auto] items-center gap-2 rounded-full bg-raised text-lg">
      {/*
        The real input sits, invisible, at the very top of the screen and
        this field shows what's typed. A focused input near the bottom makes
        iOS pan the page while the app resizes to the keyboard (the screen
        jumped). No <form> and no "name" in its attributes: Safari would
        offer contact AutoFill.
      */}
      <input
        ref={input}
        id="tq-item"
        name="tq-item"
        type="text"
        inputMode="text"
        value={draft.name}
        placeholder="Produto (opcional)"
        aria-label="Produto (opcional)"
        onChange={(event) => onName(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          input.current?.blur();
        }}
        onFocus={() => onTypingName(true)}
        onBlur={() => {
          onName(draft.name.trim());
          onTypingName(false);
        }}
        enterKeyHint="done"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="sentences"
        spellCheck={false}
        data-1p-ignore=""
        data-lpignore="true"
        data-form-type="other"
        className="pointer-events-none fixed top-0 left-0 size-px opacity-0 select-none"
      />

      <button
        type="button"
        aria-label={`Produto: ${displayName(draft)}. Toque para digitar o nome`}
        className="flex h-full min-w-0 items-center pl-5 text-left"
        onPointerDown={(event) => {
          if (!typingName) return;
          event.preventDefault(); // keep the keyboard up
          focusName();
        }}
        onClick={focusName}
      >
        <span className={`min-w-0 truncate whitespace-pre ${draft.name ? (typingName ? "text-fg-highlight" : "text-fg") : "text-fg-disabled"}`}>
          {draft.name || (typingName ? "" : "Sem nome")}
        </span>
        {typingName && <Caret />}
      </button>

      <button
        type="button"
        aria-label={`Quantidade: ${draft.units}. Toque para digitar`}
        aria-expanded={unitsActive}
        onClick={onUnitsPress}
        className={`tabular flex h-full items-center justify-center transition-colors ${
          unitsActive ? "font-medium text-fg-highlight" : quiet ? "text-fg-secondary" : "text-fg"
        }`}
      >
        {draft.units}
        {padShown && mode === "units" && <Caret />}
      </button>

      <button
        type="button"
        aria-label={`Preço: ${draft.price.formatBRL()}`}
        aria-live="polite"
        onClick={onPricePress}
        className={`tabular flex h-full min-w-20 items-center justify-end overflow-hidden pr-5 whitespace-nowrap ${
          draft.price.isZero ? "text-fg-disabled" : "font-medium text-fg-highlight"
        }`}
      >
        {draft.price.format()}
        {priceActive && <Caret />}
      </button>
    </tq-draft-row>
  );
}
