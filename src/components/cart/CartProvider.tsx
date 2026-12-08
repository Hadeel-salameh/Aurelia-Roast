"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  cartLineKey,
  cartTotals,
  type CartLine,
  type ProductType,
} from "@/lib/types";

const STORAGE_KEY = "aurelia.cart.v1";
const FULFILMENT_KEY = "aurelia.fulfilment.v1";

export type AddPayload = {
  productType: ProductType;
  slug: string;
  name: string;
  unitPriceCents: number;
  accent?: string;
  variant?: string | null;
  variantLabel?: string | null;
  meta?: string | null;
  quantity?: number;
};

type CartContextValue = {
  lines: CartLine[];
  isOpen: boolean;
  hydrated: boolean;
  fulfilment: "pickup" | "delivery";
  totals: ReturnType<typeof cartTotals>;
  add: (payload: AddPayload) => void;
  increment: (key: string) => void;
  decrement: (key: string) => void;
  remove: (key: string) => void;
  clear: () => void;
  setFulfilment: (f: "pickup" | "delivery") => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  lastAdded: string | null;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (l): l is CartLine =>
          l && typeof l.slug === "string" && typeof l.quantity === "number",
      )
      .map((l) => ({ ...l, quantity: Math.max(1, Math.min(50, l.quantity)) }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [fulfilment, setFulfilmentState] = useState<"pickup" | "delivery">("pickup");
  const [lastAdded, setLastAdded] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  /* hydrate once on the client */
  useEffect(() => {
    setLines(readStorage());
    try {
      const f = window.localStorage.getItem(FULFILMENT_KEY);
      if (f === "pickup" || f === "delivery") setFulfilmentState(f);
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  /* persist */
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* quota / private mode — cart still works in memory */
    }
  }, [lines, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(FULFILMENT_KEY, fulfilment);
    } catch {
      /* ignore */
    }
  }, [fulfilment, hydrated]);

  /* lock body scroll while the drawer is open */
  useEffect(() => {
    document.body.classList.toggle("is-locked", isOpen);
    return () => document.body.classList.remove("is-locked");
  }, [isOpen]);

  /* ESC closes */
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const flash = useCallback((name: string) => {
    setLastAdded(name);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setLastAdded(null), 2400);
  }, []);

  const add = useCallback(
    (payload: AddPayload) => {
      const variant = payload.variant ?? null;
      const key = cartLineKey(payload.productType, payload.slug, variant);
      const qty = Math.max(1, Math.min(50, payload.quantity ?? 1));

      setLines((prev) => {
        const idx = prev.findIndex((l) => l.key === key);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            quantity: Math.min(50, next[idx].quantity + qty),
          };
          return next;
        }
        return [
          ...prev,
          {
            key,
            productType: payload.productType,
            slug: payload.slug,
            name: payload.name,
            variant,
            variantLabel: payload.variantLabel ?? null,
            unitPriceCents: payload.unitPriceCents,
            quantity: qty,
            accent: payload.accent ?? "#C68B59",
            meta: payload.meta ?? null,
          },
        ];
      });
      flash(payload.name);
    },
    [flash],
  );

  const increment = useCallback((key: string) => {
    setLines((prev) =>
      prev.map((l) =>
        l.key === key ? { ...l, quantity: Math.min(50, l.quantity + 1) } : l,
      ),
    );
  }, []);

  const decrement = useCallback((key: string) => {
    setLines((prev) =>
      prev
        .map((l) => (l.key === key ? { ...l, quantity: l.quantity - 1 } : l))
        .filter((l) => l.quantity > 0),
    );
  }, []);

  const remove = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const setFulfilment = useCallback((f: "pickup" | "delivery") => {
    setFulfilmentState(f);
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((v) => !v), []);

  const totals = useMemo(() => cartTotals(lines, fulfilment), [lines, fulfilment]);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      isOpen,
      hydrated,
      fulfilment,
      totals,
      add,
      increment,
      decrement,
      remove,
      clear,
      setFulfilment,
      openCart,
      closeCart,
      toggleCart,
      lastAdded,
    }),
    [
      lines,
      isOpen,
      hydrated,
      fulfilment,
      totals,
      add,
      increment,
      decrement,
      remove,
      clear,
      setFulfilment,
      openCart,
      closeCart,
      toggleCart,
      lastAdded,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
