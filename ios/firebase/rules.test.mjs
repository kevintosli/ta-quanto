// Tests of firestore.rules on the Firestore emulator: run `npm test` here.
import { readFileSync } from "node:fs";
import { after, before, beforeEach, describe, it } from "node:test";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { deleteDoc, doc, getDoc, setDoc, Timestamp } from "firebase/firestore";

const now = () => Timestamp.now();
const product = { id: "p", name: "Pão de forma", units: 1, category: "Padaria" };
const item = { id: "a", name: "Arroz", units: 2, priceCents: 1890, addedAt: Timestamp.now() };
const store = { name: "Supermercado Sonda", address: "Av. Temeiros Barbosa 1563, Centro, São Paulo", latitude: -23.55, longitude: -46.63 };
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
    await assertSucceeds(setDoc(doc(db, "users/ana/lists/products"), { items: [product], updatedAt: now() }));
    await assertSucceeds(setDoc(doc(db, "users/ana/lists/cart"), { items: [item], store, startedAt: now(), updatedAt: now() }));
    await assertSucceeds(setDoc(doc(db, "users/ana/lists/cart"), { items: [], store: null, updatedAt: now() }));
    await assertSucceeds(setDoc(doc(db, "users/ana/purchases/p1"), { startedAt: now(), finishedAt: now(), store, items: [item] }));
    await assertSucceeds(setDoc(doc(db, "users/ana/purchases/p2"), { finishedAt: now(), items: [item] }));
    await assertSucceeds(getDoc(doc(db, "users/ana/lists/cart")));
    await assertSucceeds(deleteDoc(doc(db, "users/ana/purchases/p1")));
    await assertSucceeds(deleteDoc(doc(db, "users/ana/lists/products")));
    await assertSucceeds(deleteDoc(doc(db, "users/ana")));
  });
});

describe("someone else's data", () => {
  beforeEach(() =>
    env.withSecurityRulesDisabled((ctx) => setDoc(doc(ctx.firestore(), "users/ana/lists/cart"), { items: [item], updatedAt: now() }))
  );

  it("is closed to other people", async () => {
    const db = as("bia");
    await assertFails(getDoc(doc(db, "users/ana/lists/cart")));
    await assertFails(setDoc(doc(db, "users/ana/lists/cart"), { items: [], updatedAt: now() }));
    await assertFails(deleteDoc(doc(db, "users/ana/lists/cart")));
  });

  it("is closed without signing in", async () => {
    await assertFails(getDoc(doc(anonymous(), "users/ana/lists/cart")));
    await assertFails(setDoc(doc(anonymous(), "users/ana/lists/products"), { items: [] }));
  });
});

describe("what can be saved", () => {
  it("refuses unknown lists, fields and the user document", async () => {
    const db = as("ana");
    await assertFails(setDoc(doc(db, "users/ana/lists/wishlist"), { items: [] }));
    await assertFails(setDoc(doc(db, "users/ana/lists/products"), { items: [], extra: 1 }));
    await assertFails(setDoc(doc(db, "users/ana/lists/products"), { items: [], store }));
    await assertFails(setDoc(doc(db, "users/ana/lists/cart"), { items: [], updatedAt: now(), extra: 1 }));
    await assertFails(setDoc(doc(db, "users/ana"), { settings: { appearance: "dark" } }));
    await assertFails(setDoc(doc(db, "users/ana/somewhere/x"), { a: 1 }));
  });

  it("needs the time of the last edit in the cart", async () => {
    const db = as("ana");
    await assertFails(setDoc(doc(db, "users/ana/lists/cart"), { items: [item] }));
    await assertFails(setDoc(doc(db, "users/ana/lists/cart"), { items: [item], updatedAt: "2026-12-06T10:00" }));
    await assertFails(setDoc(doc(db, "users/ana/lists/cart"), { items: [item], startedAt: 1, updatedAt: now() }));
  });

  it("checks the market", async () => {
    const db = as("ana");
    const cart = (s) => setDoc(doc(db, "users/ana/lists/cart"), { items: [item], store: s, updatedAt: now() });
    await assertSucceeds(cart({ name: "Sonda" }));
    await assertFails(cart({ address: "Sem nome" }));
    await assertFails(cart({ name: "" }));
    await assertFails(cart({ name: "x".repeat(121) }));
    await assertFails(cart({ ...store, latitude: 91 }));
    await assertFails(cart({ ...store, longitude: "-46" }));
    await assertFails(cart({ ...store, phone: "11" }));
    await assertFails(cart("Sonda"));
  });

  it("needs a date and products in a purchase", async () => {
    const db = as("ana");
    await assertFails(setDoc(doc(db, "users/ana/purchases/p1"), { items: [item] }));
    await assertFails(setDoc(doc(db, "users/ana/purchases/p1"), { finishedAt: "2026-12-05", items: [item] }));
    await assertFails(setDoc(doc(db, "users/ana/purchases/p1"), { finishedAt: now(), items: [] }));
    await assertFails(setDoc(doc(db, "users/ana/purchases/p1"), { finishedAt: now(), items: [item], store: { name: "" } }));
  });

  it("keeps lists to 500 products", async () => {
    const db = as("ana");
    const many = Array.from({ length: 501 }, (_, i) => ({ ...product, id: String(i) }));
    await assertFails(setDoc(doc(db, "users/ana/lists/products"), { items: many }));
    await assertSucceeds(setDoc(doc(db, "users/ana/lists/products"), { items: many.slice(0, 500) }));
  });
});
