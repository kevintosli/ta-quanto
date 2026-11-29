import { Highlight, HighlightItem } from "@animate-ui/react/primitives/effects/highlight";
import { animate, useReducedMotion } from "motion/react";
import { useLayoutEffect, useRef } from "react";
import { formatAmount } from "../lib/money";
import { lineTotal, type Item } from "../state/types";

type Props = {
  items: Item[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

const RISE = { type: "spring", stiffness: 360, damping: 30, mass: 0.9 } as const;

/**
 * The product being edited gets a lime pill that slides between rows.
 *
 * A product just added rises from the price field into its place, like a
 * message sent in iMessage: it starts as a pill the color of the field,
 * right where the field is, springs up to the end of the list and the pill
 * fades away, while the rows above glide up to make room.
 */
export function CartList({ items, selectedId, onSelect }: Props) {
  const reduce = useReducedMotion();
  const rows = useRef(new Map<string, HTMLButtonElement>());
  const known = useRef<Set<string> | null>(null);

  // Where every row was on screen before this render changed the list
  // (read during render, while the DOM still shows the previous list)
  const before = new Map<string, number>();
  for (const [id, el] of rows.current) before.set(id, el.getBoundingClientRect().top);

  useLayoutEffect(() => {
    const ids = items.map((i) => i.id);
    const previous = known.current;
    known.current = new Set(ids);
    if (!previous || reduce) return;
    const added = ids.filter((id) => !previous.has(id));
    // Only a single product typed on the keypad flies; undo or reusing a
    // purchase brings many at once and just appears
    if (added.length !== 1) return;
    const row = rows.current.get(added[0]);
    if (!row) return;

    // Make room first: the list rests at the bottom, so show its end
    const scroller = row.closest<HTMLElement>("[data-tq-scroller]");
    if (scroller) scroller.scrollTop = scroller.scrollHeight;

    // Rows already there slide from where they were to their new place
    for (const [id, el] of rows.current) {
      const top = before.get(id);
      if (id === added[0] || top === undefined) continue;
      const delta = top - el.getBoundingClientRect().top;
      if (Math.abs(delta) > 0.5) animate(el, { y: [delta, 0] }, RISE);
    }

    // The list clips its rows, so a copy of the new row flies above
    // everything, from the price field to the row's place; the real row
    // shows up when it lands
    const field = document.querySelector<HTMLElement>("[data-tq-field]");
    const to = row.getBoundingClientRect();
    const from = field?.getBoundingClientRect();
    const dy = from ? from.top + from.height / 2 - (to.top + to.height / 2) : 96;
    const ghost = row.cloneNode(true) as HTMLElement;
    ghost.setAttribute("aria-hidden", "true");
    ghost.tabIndex = -1;
    Object.assign(ghost.style, {
      position: "fixed",
      left: `${to.left}px`,
      top: `${to.top}px`,
      width: `${to.width}px`,
      height: `${to.height}px`,
      margin: "0",
      zIndex: "15",
      pointerEvents: "none",
    });
    document.body.appendChild(ghost);
    row.style.opacity = "0";
    const pill = ghost.querySelector<HTMLElement>("[data-tq-pill]");
    const flights = [animate(ghost, { y: [dy, 0], scale: [0.94, 1] }, RISE)];
    if (pill) flights.push(animate(pill, { opacity: [1, 1, 0] }, { duration: 0.55, times: [0, 0.55, 1], ease: "easeOut" }));
    Promise.all(flights).finally(() => {
      row.style.opacity = "";
      ghost.remove();
    });
    // `before` is measured again on every render, so it is always current
  }, [items]);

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
                    ref={(el) => {
                      if (el) rows.current.set(item.id, el);
                      else rows.current.delete(item.id);
                    }}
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
                    {/* The field's color while the new row rises */}
                    <span
                      aria-hidden
                      data-tq-pill
                      className="absolute inset-0 -z-10 rounded-full bg-raised opacity-0"
                    />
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
