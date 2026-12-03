import { jsx as _jsx } from "react/jsx-runtime";
import { Icon } from "../../ui/Icon";
const dot = (id) => ({ id, content: _jsx(Icon, { name: "dot", size: 28, text: "key" }), tone: "muted" });
function digitRows(entry, last) {
    const digit = (n) => ({
        id: `d${n}`,
        content: n,
        trigger: "instant",
        onPress: () => entry.typeDigit(n),
    });
    return [
        [digit(7), digit(8), digit(9)],
        [digit(4), digit(5), digit(6)],
        [digit(1), digit(2), digit(3)],
        [last[0], digit(0), last[1]],
    ];
}
const backspace = (entry, label) => ({
    id: "erase",
    content: _jsx(Icon, { name: "backspace", size: 26, text: "key" }),
    label,
    trigger: "repeat",
    onPress: entry.erase,
    canRepeat: () => entry.canErase,
});
/** Typing the price: ⌫ once there is one, ✓ (lime) when it can be added. */
function priceLayout(entry) {
    const { draft } = entry;
    const left = draft.isReady
        ? backspace(entry, "Apagar último dígito")
        : draft.isEditing
            ? { id: "remove", content: _jsx(Icon, { name: "trash", size: 26, text: "key" }), label: "Remover produto do carrinho", tone: "destructive", onPress: entry.removeEditing }
            : dot("left");
    const right = draft.isReady
        ? {
            id: "confirm",
            content: _jsx(Icon, { name: "check", size: 28, text: "key", onLight: true }),
            label: draft.isEditing ? "Salvar alterações" : "Adicionar ao carrinho",
            tone: "accent",
            onPress: entry.confirm,
        }
        : { ...dot("right"), label: "Adicionar ao carrinho", onPress: entry.confirm };
    return digitRows(entry, [left, right]);
}
/** Common quantities, one tap away; "Outro" types any other. */
const PRESETS = [
    [1, 2, 3],
    [4, 6, 12],
    [10, 20, 24],
];
function presetsLayout(entry) {
    const preset = (n) => ({
        id: `p${n}`,
        content: n,
        label: `${n} ${n === 1 ? "unidade" : "unidades"}`,
        tone: entry.draft.units === n ? "selected" : "default",
        onPress: () => entry.chooseUnits(n),
    });
    return [
        ...PRESETS.map((row) => [preset(row[0]), preset(row[1]), preset(row[2])]),
        [
            { id: "minus", content: _jsx(Icon, { name: "minus", size: 26, text: "key" }), label: "Diminuir quantidade", onPress: () => entry.stepUnits(-1) },
            { id: "other", content: _jsx("span", { className: "text-base", children: "Outro" }), label: "Digitar outra quantidade", onPress: entry.typeUnits },
            { id: "plus", content: _jsx(Icon, { name: "plus", size: 26, text: "key" }), label: "Aumentar quantidade", onPress: () => entry.stepUnits(1) },
        ],
    ];
}
/** Typing the quantity: ✓ goes back to the price. */
function unitsLayout(entry) {
    return digitRows(entry, [
        backspace(entry, "Apagar último dígito da quantidade"),
        { id: "done", content: _jsx(Icon, { name: "check", size: 28, text: "key", onLight: true }), label: "Pronto", tone: "accent", onPress: entry.focusPrice },
    ]);
}
const LAYOUTS = { price: priceLayout, presets: presetsLayout, units: unitsLayout };
export const PAD_LABELS = {
    price: "Teclado do preço",
    presets: "Quantidades",
    units: "Teclado da quantidade",
};
/** The keys of the number pad for the current mode. */
export const padLayout = (entry) => LAYOUTS[entry.mode](entry);
