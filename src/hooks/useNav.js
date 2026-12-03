import { createContext, useContext } from "react";
export const TABS = ["carrinho", "historico", "ajustes"];
/** The app's screens, as offered by the menus. */
export const SCREENS = [
    { value: "carrinho", label: "Mercado", icon: "cart" },
    { value: "historico", label: "Histórico", icon: "history" },
    { value: "ajustes", label: "Ajustes", icon: "settings" },
];
export const NavContext = createContext({ tab: "carrinho", setTab: () => { } });
export const useNav = () => useContext(NavContext);
