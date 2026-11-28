import {
  BottomNavigation,
  BottomNavigationHighlight,
  BottomNavigationHighlightItem,
  BottomNavigationItem,
  BottomNavigationLabel,
} from "@animate-ui/react/primitives/bottom-navigation";
import { Icon } from "./Icon";

export type Tab = "carrinho" | "historico" | "ajustes";

const TABS: { value: Tab; label: string; icon: string }[] = [
  { value: "carrinho", label: "Carrinho", icon: "shopping_cart" },
  { value: "historico", label: "Histórico", icon: "history" },
  { value: "ajustes", label: "Ajustes", icon: "settings" },
];

type Props = {
  value: Tab;
  onChange: (tab: Tab) => void;
  /** Small number on the cart tab (products in the cart). */
  cartCount: number;
};

export function BottomNav({ value, onChange, cartCount }: Props) {
  return (
    <BottomNavigation
      value={value}
      onValueChange={(next) => onChange(next as Tab)}
      aria-label="Seções do aplicativo"
      className="flex justify-center px-6 pt-1"
      style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)" }}
    >
      <div className="flex items-center gap-1 rounded-full bg-glass p-1 shadow-tq backdrop-blur-xl">
        <BottomNavigationHighlight className="inset-0 rounded-full bg-accent">
          {TABS.map((tab) => {
            const active = tab.value === value;
            return (
              <BottomNavigationHighlightItem key={tab.value} value={tab.value}>
                <BottomNavigationItem
                  value={tab.value}
                  asChild
                  tapScale={0.94}
                >
                  <button
                    type="button"
                    aria-label={tab.label}
                    className={`relative z-[1] flex h-12 items-center gap-1.5 rounded-full px-4 transition-colors ${
                      active ? "text-on-accent" : "text-fg-secondary"
                    }`}
                  >
                    <span className="relative flex">
                      <Icon name={tab.icon} size={26} fill={active} />
                      {tab.value === "carrinho" && cartCount > 0 && !active && (
                        <span className="tabular absolute -top-1 -right-2 min-w-4 rounded-full bg-accent px-1 text-center text-[10px] leading-4 font-semibold text-on-accent">
                          {cartCount > 99 ? "99+" : cartCount}
                        </span>
                      )}
                    </span>
                    <BottomNavigationLabel show="active" className="text-[15px] font-semibold">
                      {tab.label}
                    </BottomNavigationLabel>
                  </button>
                </BottomNavigationItem>
              </BottomNavigationHighlightItem>
            );
          })}
        </BottomNavigationHighlight>
      </div>
    </BottomNavigation>
  );
}
