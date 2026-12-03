import { createContext, useContext } from "react";
import type { IconName } from "../ui/Icon";

export type Tab = "carrinho" | "historico" | "ajustes";

export const TABS: readonly Tab[] = ["carrinho", "historico", "ajustes"];

/** The app's screens, as offered by the menus. */
export const SCREENS: readonly { value: Tab; label: string; icon: IconName }[] = [
  { value: "carrinho", label: "Mercado", icon: "cart" },
  { value: "historico", label: "Histórico", icon: "history" },
  { value: "ajustes", label: "Ajustes", icon: "settings" },
];

type Navigation = { tab: Tab; setTab: (tab: Tab) => void };

export const NavContext = createContext<Navigation>({ tab: "carrinho", setTab: () => {} });

export const useNav = () => useContext(NavContext);
