import { jsx as _jsx } from "react/jsx-runtime";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import { StoreProvider } from "./state/store";
import "./index.css";
// Nothing in the app can be dragged (images, links, text)
document.addEventListener("dragstart", (event) => event.preventDefault());
createRoot(document.getElementById("root")).render(_jsx(StrictMode, { children: _jsx(StoreProvider, { children: _jsx(App, {}) }) }));
