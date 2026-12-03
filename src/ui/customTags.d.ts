import type { DetailedHTMLProps, HTMLAttributes } from "react";

/**
 * The app's own HTML tags: each part of the interface renders as a named
 * element, so the page reads like its structure:
 *
 *   <tq-app>
 *     <tq-cart>
 *       <tq-purchased-list/> <tq-cart-total/>
 *       <tq-wishlist/>
 *       <tq-keyboard> <tq-entry-field/> <tq-number-pad/> </tq-keyboard>
 *     </tq-cart>
 *   </tq-app>
 *
 * Custom element names need a hyphen, hence the "tq-" (Tá Quanto) prefix.
 * They are plain elements styled by React components (see index.css for
 * their default display).
 */
type Tag = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>;

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "tq-app": Tag;
      "tq-cart": Tag;
      "tq-purchased-list": Tag;
      "tq-cart-total": Tag;
      "tq-empty-state": Tag;
      "tq-wishlist": Tag;
      "tq-keyboard": Tag;
      "tq-entry-field": Tag;
      "tq-number-pad": Tag;
      "tq-finish-bar": Tag;
      "tq-row-menu": Tag;
      "tq-toasts": Tag;
      "tq-screen-header": Tag;
      "tq-history": Tag;
      "tq-settings": Tag;
      "tq-desktop-qr": Tag;
    }
  }
}
