import { Highlight, HighlightItem } from "@animate-ui/react/primitives/effects/highlight";
import { formatAmount } from "../lib/money";
import { lineTotal, type Item } from "../state/types";

type Props = {
  items: Item[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

/** The product being edited gets a lime pill that slides between rows. */
export function CartList({ items, selectedId, onSelect }: Props) {
  return (
    <div className="rounded-[28px] bg-card px-2 pt-4 pb-6">
      <Highlight
        controlledItems
        value={selectedId}
        hover={false}
        click={false}
        className="inset-0 rounded-full bg-accent"
        transition={{ type: "spring", stiffness: 420, damping: 38 }}
      >
        <ul className="flex flex-col">
          {items.map((item) => {
            const selected = item.id === selectedId;
            return (
              <HighlightItem key={item.id} value={item.id} as="li" className="relative">
                  <button
                    type="button"
                    aria-pressed={selected}
                    aria-label={`${item.name || "Sem nome"}, ${item.units} ${
                      item.units === 1 ? "unidade" : "unidades"
                    }, R$ ${formatAmount(lineTotal(item))}. Toque para editar`}
                    onClick={() => onSelect(item.id)}
                    className={`relative z-[1] flex h-11 w-full items-center gap-2 rounded-full px-3 text-left text-base leading-relaxed transition-colors ${
                      selected ? "text-on-accent" : "text-fg active:bg-holo"
                    }`}
                  >
                    <span
                      className={`min-w-0 flex-1 truncate ${
                        !item.name && !selected ? "text-fg-disabled" : ""
                      }`}
                    >
                      {item.name || "Sem nome"}
                    </span>
                    <span className="tabular w-12 shrink-0 text-center">{item.units}</span>
                    <span className="tabular flex min-w-20 shrink-0 gap-2 whitespace-nowrap">
                      <span>R$</span>
                      <span className="flex-1 text-right">{formatAmount(lineTotal(item))}</span>
                    </span>
                  </button>
              </HighlightItem>
            );
          })}
        </ul>
      </Highlight>
    </div>
  );
}
