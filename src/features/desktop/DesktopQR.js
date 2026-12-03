import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
/** On a computer, point people to their phone instead. */
export function DesktopQR() {
    const [src, setSrc] = useState("");
    useEffect(() => {
        // The QR library is only needed here, so it loads on demand
        import("qrcode").then(({ default: QRCode }) => QRCode.toDataURL(window.location.href, {
            margin: 2,
            scale: 7,
            color: { dark: "#fafafa", light: "#09090b" },
        })).then(setSrc, () => setSrc(""));
    }, []);
    return (_jsxs("tq-desktop-qr", { role: "main", className: "flex h-full flex-col items-center justify-center gap-6 px-6 text-center", children: [src && _jsx("img", { draggable: false, src: src, alt: "C\u00F3digo QR com o endere\u00E7o do T\u00E1 Quanto", className: "size-56 rounded-3xl shadow-tq" }), _jsx("h1", { className: "max-w-md text-xl font-semibold", children: "Escaneie o c\u00F3digo com a c\u00E2mera do seu celular para abrir o T\u00E1 Quanto" }), _jsx("p", { className: "max-w-md rounded-full bg-card px-4 py-2 text-sm text-fg-secondary shadow-tq", children: "Este aplicativo foi feito para usar no celular, enquanto voc\u00EA faz as compras" })] }));
}
