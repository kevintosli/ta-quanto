import { createContext, useContext } from "react";

export type Tab = "carrinho" | "historico" | "ajustes";

export const TABS: Tab[] = ["carrinho", "historico", "ajustes"];

/** Screens offered by the menu under the header title. */
export const SCREENS: { value: Tab; label: string; icon: string }[] = [
  { value: "carrinho", label: "Mercado", icon: "shopping_cart" },
  { value: "historico", label: "Histórico", icon: "history" },
  { value: "ajustes", label: "Ajustes", icon: "settings" },
];

export const NavContext = createContext<{ tab: Tab; setTab: (tab: Tab) => void }>({
  tab: "carrinho",
  setTab: () => {},
});

export const useNav = () => useContext(NavContext);
