import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useRef } from "react";
import { displayName } from "../../domain/Item";
import { card, cardShape } from "../../ui/surface";
const Caret = () => _jsx("span", { "aria-hidden": true, className: "tq-caret ml-px h-[22px] w-0.5 shrink-0 rounded-full bg-brand" });
/**
 * The product being typed, in the same three columns as the list: name,
 * quantity and price. Each part is a button: the name opens the phone's
 * keyboard, the quantity shows the presets, the price the number pad.
 */
export function EntryField({ draft, mode, padShown, typingName, onName, onTypingName, onUnitsPress, onPricePress }) {
    const input = useRef(null);
    const focusName = () => input.current?.focus({ preventScroll: true });
    const quiet = !draft.isReady && draft.units === 1;
    const unitsActive = padShown && (mode === "presets" || mode === "units");
    const priceActive = padShown && mode === "price" && !typingName;
    return (_jsxs("tq-entry-field", { className: `grid h-14 shrink-0 grid-cols-[minmax(0,1fr)_48px_108px] text-base ${card} ${cardShape.top}`, children: [_jsx("input", { ref: input, id: "tq-item", name: "tq-item", type: "text", inputMode: "text", value: draft.name, placeholder: "Produto (opcional)", "aria-label": "Produto (opcional)", onChange: (event) => onName(event.target.value), onKeyDown: (event) => {
                    if (event.key !== "Enter")
                        return;
                    event.preventDefault();
                    input.current?.blur();
                }, onFocus: () => onTypingName(true), onBlur: () => {
                    onName(draft.name.trim());
                    onTypingName(false);
                }, enterKeyHint: "done", autoComplete: "off", autoCorrect: "off", autoCapitalize: "sentences", spellCheck: false, "data-1p-ignore": "", "data-lpignore": "true", "data-form-type": "other", className: "pointer-events-none fixed top-0 left-0 size-px opacity-0 select-none" }), _jsxs("button", { type: "button", "aria-label": `Produto: ${displayName(draft)}. Toque para digitar o nome`, className: "flex min-w-0 items-center pr-2 pl-5 text-left", onPointerDown: (event) => {
                    if (!typingName)
                        return;
                    event.preventDefault(); // keep the keyboard up
                    focusName();
                }, onClick: focusName, children: [_jsx("span", { className: `min-w-0 truncate whitespace-pre ${draft.name ? (typingName ? "text-fg-highlight" : "text-fg") : "text-fg-disabled"}`, children: draft.name || (typingName ? "" : "Sem nome") }), typingName && _jsx(Caret, {})] }), _jsxs("button", { type: "button", "aria-label": `Quantidade: ${draft.units}. Toque para escolher`, "aria-expanded": unitsActive, onClick: onUnitsPress, className: `tabular m-1 flex items-center justify-center rounded-2xl transition-colors ${unitsActive ? "bg-raised text-fg-highlight" : quiet ? "text-fg-disabled" : "text-fg"}`, children: [draft.units, padShown && mode === "units" && _jsx(Caret, {})] }), _jsxs("button", { type: "button", "aria-label": `Preço: ${draft.price.formatBRL()}`, "aria-live": "polite", onClick: onPricePress, className: `tabular flex min-w-0 items-center justify-end overflow-hidden pr-5 pl-1 whitespace-nowrap ${draft.price.isZero ? "text-fg-disabled" : "text-fg"}`, children: [draft.price.format(), priceActive && _jsx(Caret, {})] })] }));
}
