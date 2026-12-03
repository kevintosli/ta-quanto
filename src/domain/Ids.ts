/** Unique ids for products and purchases, ordered by creation time. */
export class Ids {
  private static counter = 0;

  static next(): string {
    return `${Date.now().toString(36)}-${(Ids.counter++).toString(36)}`;
  }
}
