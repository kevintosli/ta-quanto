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
  return (
    <tq-desktop-qr role="main" className="flex h-full flex-col items-center justify-center gap-6 px-6 text-center">
      {src && <img draggable={false} src={src} alt="Código QR com o endereço do Tá Quanto" className="size-56 rounded-3xl shadow-tq" />}
      <h1 className="max-w-md text-xl font-semibold">
        Escaneie o código com a câmera do seu celular para abrir o Tá Quanto
      </h1>
      <p className="max-w-md rounded-full bg-card px-4 py-2 text-sm text-fg-secondary shadow-tq">
        Este aplicativo foi feito para usar no celular, enquanto você faz as compras
      </p>
    </tq-desktop-qr>
  );
}
