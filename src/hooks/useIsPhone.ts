import { useEffect, useState } from "react";

// Same rule as the previous app: phones of any size and in landscape count,
// desktops get a QR code instead.
function isPhone() {
  // The test build (npm run build:teste) is tried out on a computer too
  if (import.meta.env.MODE === "teste") return true;
  const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const shortest = Math.min(window.innerWidth, window.innerHeight);
  return window.innerWidth <= 600 || (coarse && shortest <= 600);
}

export function useIsPhone() {
  const [phone, setPhone] = useState(isPhone);
  useEffect(() => {
    let frame = 0;
    const onResize = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setPhone(isPhone()));
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, []);
  return phone;
}
