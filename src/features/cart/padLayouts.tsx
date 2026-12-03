import { Units } from "../../domain/Item";
import { Icon } from "../../ui/Icon";
import type { PadKey, PadLayout } from "../../ui/NumberPad";
import type { CartEntry } from "./useCartEntry";

/**
 * The calculator (Figma "Teclado"): function keys on the left, the digits,
 * and ✓ at the bottom right.
 *
 *   ⌫ 7 8 9
 *   + 4 5 6
 *   − 1 2 3
 *   C 00 0 ✓   (C turns into AC when nothing is typed)
 */
export function padLayout(entry: CartEntry): PadLayout {
  const { draft, mode } = entry;
  const units = mode === "units";

  const digit = (n: number): PadKey => ({
    id: `d${n}`,
    content: n,
    trigger: "instant",
    onPress: () => entry.typeDigit(n),
  });
  const fn = (key: Omit<PadKey, "tone">): PadKey => ({ ...key, tone: "function" });

  const erase = fn({
    id: "erase",
    content: <Icon name="backspace" size={40} text="key" />,
    label: units ? "Apagar último dígito da quantidade" : "Apagar último dígito",
    trigger: "repeat",
    onPress: entry.erase,
    canRepeat: () => entry.canErase,
  });
  const plus = fn({
    id: "plus",
    content: <Icon name="plus" size={32} text="key" />,
    label: "Mais uma unidade",
    trigger: "repeat",
    onPress: () => entry.stepUnits(1),
    canRepeat: () => entry.draft.units < Units.MAX,
  });
  const minus = fn({
    id: "minus",
    content: <Icon name="minus" size={32} text="key" />,
    label: "Menos uma unidade",
    trigger: "repeat",
    onPress: () => entry.stepUnits(-1),
    canRepeat: () => entry.draft.units > Units.MIN,
  });
  const clear = fn({
    id: "clear",
    // C clears what was typed; with nothing typed it becomes AC (cancels the product).
    content: entry.canErase ? "C" : "AC",
    label: !entry.canErase ? "Cancelar produto" : units ? "Quantidade 1" : "Limpar preço",
    onPress: entry.clear,
  });
  const doubleZero: PadKey = { id: "d00", content: "00", label: "Dois zeros", trigger: "instant", onPress: entry.typeDoubleZero };
  const confirm: PadKey = units
    ? { id: "done", content: <Icon name="check" size={36} text="key" onLight />, label: "Pronto", tone: "accent", onPress: entry.focusPrice }
    : {
        id: "confirm",
        content: <Icon name="check" size={36} text="key" onLight={draft.isReady} />,
        label: draft.isEditing ? "Salvar alterações" : "Adicionar ao carrinho",
        tone: draft.isReady ? "accent" : "accent-off",
        onPress: entry.confirm,
      };

  return [
    [erase, digit(7), digit(8), digit(9)],
    [plus, digit(4), digit(5), digit(6)],
    [minus, digit(1), digit(2), digit(3)],
    [clear, doubleZero, digit(0), confirm],
  ];
}

export const PAD_LABELS = {
  price: "Teclado do preço",
  units: "Teclado da quantidade",
} as const;
