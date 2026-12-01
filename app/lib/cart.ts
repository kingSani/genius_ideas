"use client";

import { useSyncExternalStore } from "react";

export type CartItem = {
  productId: number;
  size: string | null;
  quantity: number;
  // Display snapshot only. The server re-prices everything at checkout.
  name: string;
  image: string;
  category: string;
  unitPriceNgn: number;
};

const STORAGE_KEY = "gi_cart_v1";
const EMPTY: CartItem[] = [];

let snapshot: CartItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function read(): CartItem[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as CartItem[]) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function ensureLoaded() {
  if (!loaded && typeof window !== "undefined") {
    snapshot = read();
    loaded = true;
  }
}

function emit() {
  listeners.forEach((l) => l());
}

function commit(next: CartItem[]) {
  loaded = true;
  snapshot = next.length ? next : EMPTY;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable (private mode) — cart still works in memory */
  }
  emit();
}

function subscribe(listener: () => void) {
  if (!loaded) {
    snapshot = read();
    loaded = true;
  }
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      snapshot = read();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const getSnapshot = () => snapshot;
const getServerSnapshot = () => EMPTY;

const same = (a: CartItem, productId: number, size: string | null) =>
  a.productId === productId && a.size === size;

export function addToCart(item: Omit<CartItem, "quantity">, quantity = 1) {
  ensureLoaded();
  const items = [...snapshot];
  const existing = items.findIndex((i) => same(i, item.productId, item.size));
  if (existing >= 0) {
    items[existing] = {
      ...items[existing],
      ...item,
      quantity: Math.min(20, items[existing].quantity + quantity),
    };
  } else {
    items.push({ ...item, quantity: Math.min(20, quantity) });
  }
  commit(items);
}

export function setQuantity(productId: number, size: string | null, quantity: number) {
  ensureLoaded();
  if (quantity < 1) return removeFromCart(productId, size);
  commit(
    snapshot.map((i) =>
      same(i, productId, size) ? { ...i, quantity: Math.min(20, quantity) } : i,
    ),
  );
}

export function removeFromCart(productId: number, size: string | null) {
  ensureLoaded();
  commit(snapshot.filter((i) => !same(i, productId, size)));
}

export function clearCart() {
  commit([]);
}

export function useCart() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  return { items, count };
}
