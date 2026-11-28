import { useLayoutEffect, useRef } from "react";

/**
 * Report an element's height (border box) whenever it changes, e.g. while
 * the number pad opens or closes. Reports 0 when the element unmounts.
 */
export function useHeight<T extends HTMLElement>(onHeight: (height: number) => void) {
  const ref = useRef<T>(null);
  const callback = useRef(onHeight);
  callback.current = onHeight;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const report = () => callback.current(Math.ceil(el.getBoundingClientRect().height));
    report();
    const observer = new ResizeObserver(report);
    observer.observe(el);
    return () => {
      observer.disconnect();
      callback.current(0);
    };
  }, []);

  return ref;
}
