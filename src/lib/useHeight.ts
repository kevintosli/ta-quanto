import { useCallback, useEffect, useRef } from "react";

/**
 * Report an element's height whenever it changes, e.g. while the number pad
 * opens or closes. Returns a callback ref, so it keeps working when the
 * element is removed and created again (the tabs hide while typing): it
 * reports 0 while the element is gone and measures the new one when it
 * comes back.
 */
export function useHeight<T extends HTMLElement>(onHeight: (height: number) => void) {
  const callback = useRef(onHeight);
  callback.current = onHeight;
  const observer = useRef<ResizeObserver | null>(null);

  const ref = useCallback((el: T | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!el) {
      callback.current(0);
      return;
    }
    const report = () => callback.current(Math.ceil(el.getBoundingClientRect().height));
    report();
    observer.current = new ResizeObserver(report);
    observer.current.observe(el);
  }, []);

  useEffect(() => () => observer.current?.disconnect(), []);
  return ref;
}
