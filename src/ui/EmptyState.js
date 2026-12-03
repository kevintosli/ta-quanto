import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Icon } from "./Icon";
/** Centered icon, title and a short explanation, for lists with nothing in them. */
export function EmptyState({ icon, title, children, className = "" }) {
    return (_jsxs("tq-empty-state", { className: `m-auto flex flex-col items-center gap-2 px-8 py-6 text-center ${className}`, children: [_jsx("span", { className: "flex size-18 items-center justify-center rounded-full bg-raised [@media(max-height:640px)]:hidden", children: _jsx(Icon, { name: icon, size: 32 }) }), _jsx("h2", { className: "text-lg font-medium text-fg-highlight", children: title }), children && _jsx("p", { className: "max-w-72 text-sm text-fg-secondary", children: children })] }));
}
