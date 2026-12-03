import { Icon } from "../../ui/Icon";
import type { PadKey, PadLayout } from "../../ui/NumberPad";
import type { CartEntry } from "./useCartEntry";

const dot = (id: string): PadKey => ({ id, content: <Icon name="dot" size={28} text="key" />, tone: "muted" });

function digitRows(entry: CartEntry, last: [PadKey, PadKey]): PadLayout {
  const digit = (n: number): PadKey => ({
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

const backspace = (entry: CartEntry, label: string): PadKey => ({
  id: "erase",
  content: <Icon name="backspace" size={26} text="key" />,
  label,
  trigger: "repeat",
  onPress: entry.erase,
  canRepeat: () => entry.canErase,
});

/** Typing the price: ⌫ once there is one, ✓ (lime) when it can be added. */
function priceLayout(entry: CartEntry): PadLayout {
  const { draft } = entry;
  const left: PadKey = draft.isReady
    ? backspace(entry, "Apagar último dígito")
    : draft.isEditing
      ? { id: "remove", content: <Icon name="trash" size={26} text="key" />, label: "Remover produto do carrinho", tone: "destructive", onPress: entry.removeEditing }
      : dot("left");
  const right: PadKey = draft.isReady
    ? {
        id: "confirm",
        content: <Icon name="check" size={28} text="key" onLight />,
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
] as const;

function presetsLayout(entry: CartEntry): PadLayout {
  const preset = (n: number): PadKey => ({
    id: `p${n}`,
    content: n,
    label: `${n} ${n === 1 ? "unidade" : "unidades"}`,
    tone: entry.draft.units === n ? "selected" : "default",
    onPress: () => entry.chooseUnits(n),
  });
  return [
    ...PRESETS.map((row) => [preset(row[0]), preset(row[1]), preset(row[2])] as const),
    [
      { id: "minus", content: <Icon name="minus" size={26} text="key" />, label: "Diminuir quantidade", onPress: () => entry.stepUnits(-1) },
      { id: "other", content: <span className="text-base">Outro</span>, label: "Digitar outra quantidade", onPress: entry.typeUnits },
      { id: "plus", content: <Icon name="plus" size={26} text="key" />, label: "Aumentar quantidade", onPress: () => entry.stepUnits(1) },
    ],
  ];
}

/** Typing the quantity: ✓ goes back to the price. */
function unitsLayout(entry: CartEntry): PadLayout {
  return digitRows(entry, [
    backspace(entry, "Apagar último dígito da quantidade"),
    { id: "done", content: <Icon name="check" size={28} text="key" onLight />, label: "Pronto", tone: "accent", onPress: entry.focusPrice },
  ]);
}

const LAYOUTS = { price: priceLayout, presets: presetsLayout, units: unitsLayout } as const;

export const PAD_LABELS = {
  price: "Teclado do preço",
  presets: "Quantidades",
  units: "Teclado da quantidade",
} as const;

/** The keys of the number pad for the current mode. */
export const padLayout = (entry: CartEntry): PadLayout => LAYOUTS[entry.mode](entry);
