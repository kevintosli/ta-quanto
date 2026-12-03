/** Unique ids for products and purchases, ordered by creation time. */
export class Ids {
    static counter = 0;
    static next() {
        return `${Date.now().toString(36)}-${(Ids.counter++).toString(36)}`;
    }
}
