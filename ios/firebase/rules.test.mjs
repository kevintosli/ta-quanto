// Tests of firestore.rules on the Firestore emulator: run `npm test` here.
import { readFileSync } from "node:fs";
import { after, before, beforeEach, describe, it } from "node:test";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { deleteDoc, doc, getDoc, setDoc, Timestamp } from "firebase/firestore";

const item = { id: "a", name: "Arroz", units: 2, priceCents: 1890 };
let env;

before(async () => {
  const [host, port] = (process.env.FIRESTORE_EMULATOR_HOST ?? "127.0.0.1:8080").split(":");
  env = await initializeTestEnvironment({
    projectId: "demo-ta-quanto",
    firestore: { rules: readFileSync(new URL("firestore.rules", import.meta.url), "utf8"), host, port: Number(port) },
  });
});
after(() => env.cleanup());
beforeEach(() => env.clearFirestore());

const as = (uid) => env.authenticatedContext(uid).firestore();
const anonymous = () => env.unauthenticatedContext().firestore();

describe("a person's own data", () => {
  it("can be written, read and deleted", async () => {
    const db = as("ana");
    await assertSucceeds(setDoc(doc(db, "users/ana"), { settings: { haptics: true, sound: false }, padExtra: 24, updatedAt: Timestamp.now() }));
    await assertSucceeds(setDoc(doc(db, "users/ana/lists/cart"), { items: [item], updatedAt: Timestamp.now() }));
    await assertSucceeds(setDoc(doc(db, "users/ana/lists/wishlist"), { items: [] }));
    await assertSucceeds(setDoc(doc(db, "users/ana/purchases/p1"), { finishedAt: Timestamp.now(), items: [item] }));
    await assertSucceeds(getDoc(doc(db, "users/ana/lists/cart")));
    await assertSucceeds(deleteDoc(doc(db, "users/ana/purchases/p1")));
    await assertSucceeds(deleteDoc(doc(db, "users/ana")));
  });
});

describe("someone else's data", () => {
  beforeEach(() =>
    env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), "users/ana/lists/cart"), { items: [item] }))
  );

  it("is closed to other people", async () => {
    const db = as("bia");
    await assertFails(getDoc(doc(db, "users/ana/lists/cart")));
    await assertFails(setDoc(doc(db, "users/ana/lists/cart"), { items: [] }));
    await assertFails(deleteDoc(doc(db, "users/ana/lists/cart")));
  });

  it("is closed without signing in", async () => {
    await assertFails(getDoc(doc(anonymous(), "users/ana/lists/cart")));
    await assertFails(setDoc(doc(anonymous(), "users/ana"), { padExtra: 0 }));
  });
});

describe("what can be saved", () => {
  it("refuses unknown lists and fields", async () => {
    const db = as("ana");
    await assertFails(setDoc(doc(db, "users/ana/lists/other"), { items: [] }));
    await assertFails(setDoc(doc(db, "users/ana/lists/cart"), { items: [], extra: 1 }));
    await assertFails(setDoc(doc(db, "users/ana"), { name: "Ana" }));
    await assertFails(setDoc(doc(db, "users/ana/somewhere/x"), { a: 1 }));
  });

  it("checks the settings and the keypad height", async () => {
    const db = as("ana");
    await assertFails(setDoc(doc(db, "users/ana"), { settings: { haptics: "yes" } }));
    await assertFails(setDoc(doc(db, "users/ana"), { settings: { haptics: true, volume: 3 } }));
    await assertFails(setDoc(doc(db, "users/ana"), { padExtra: 100 }));
    await assertFails(setDoc(doc(db, "users/ana"), { padExtra: -1 }));
    await assertSucceeds(setDoc(doc(db, "users/ana"), { padExtra: 72 }));
  });

  it("needs a date and products in a purchase", async () => {
    const db = as("ana");
    await assertFails(setDoc(doc(db, "users/ana/purchases/p1"), { items: [item] }));
    await assertFails(setDoc(doc(db, "users/ana/purchases/p1"), { finishedAt: "2026-12-05", items: [item] }));
    await assertFails(setDoc(doc(db, "users/ana/purchases/p1"), { finishedAt: Timestamp.now(), items: [] }));
  });

  it("keeps lists to 500 products", async () => {
    const db = as("ana");
    const many = Array.from({ length: 501 }, (_, i) => ({ ...item, id: String(i) }));
    await assertFails(setDoc(doc(db, "users/ana/lists/cart"), { items: many }));
    await assertSucceeds(setDoc(doc(db, "users/ana/lists/cart"), { items: many.slice(0, 500) }));
  });
});
