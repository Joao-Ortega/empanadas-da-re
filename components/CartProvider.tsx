"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  MENU_ITEMS,
  MIN_ORDER_TOTAL_UNITS,
  MIN_QUANTITY_PER_FLAVOR,
  calculateCartTotals,
  type CartItemEntry,
  type ResolvedCartItem,
} from "@/data/empanadas";

const STORAGE_KEY = "empanadas_da_re_cart_v1";

export interface RecentOrderEntry {
  code: string;
  accessToken: string;
  total: number;
  createdAt: string;
}

const MAX_RECENT_ORDERS = 5;

interface PersistedCartState {
  entries: CartItemEntry[];
  regionId: string;
  recentOrders: RecentOrderEntry[];
}

const EMPTY_STATE: PersistedCartState = {
  entries: [],
  regionId: "paranoa-itapoa",
  recentOrders: [],
};

let cachedRaw: string | null | undefined = undefined;
let cachedState: PersistedCartState = EMPTY_STATE;
const listeners = new Set<() => void>();

function parsePersistedState(raw: string | null): PersistedCartState {
  if (!raw) return EMPTY_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedCartState>;
    const entries = Array.isArray(parsed.entries)
      ? parsed.entries
          .filter(
            (entry): entry is CartItemEntry =>
              typeof entry === "object" &&
              entry !== null &&
              typeof entry.itemId === "number" &&
              typeof entry.quantity === "number" &&
              Number.isFinite(entry.quantity) &&
              entry.quantity > 0
          )
          .map((entry) => ({
            itemId: entry.itemId,
            quantity: Math.max(MIN_QUANTITY_PER_FLAVOR, Math.floor(entry.quantity)),
          }))
      : [];
    const regionId =
      typeof parsed.regionId === "string" && parsed.regionId.length > 0
        ? parsed.regionId
        : "paranoa-itapoa";
    const recentOrders = Array.isArray(parsed.recentOrders)
      ? parsed.recentOrders
          .filter(
            (order): order is RecentOrderEntry =>
              typeof order === "object" &&
              order !== null &&
              typeof order.code === "string" &&
              order.code.length > 0 &&
              typeof order.accessToken === "string" &&
              order.accessToken.length > 0 &&
              typeof order.total === "number" &&
              Number.isFinite(order.total) &&
              typeof order.createdAt === "string"
          )
          .slice(0, MAX_RECENT_ORDERS)
      : [];
    return { entries, regionId, recentOrders };
  } catch {
    return EMPTY_STATE;
  }
}

function getClientSnapshot(): PersistedCartState {
  if (typeof window === "undefined") return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedState;
    }
    cachedRaw = raw;
    cachedState = parsePersistedState(raw);
    return cachedState;
  } catch {
    return cachedState;
  }
}

function getServerSnapshot(): PersistedCartState {
  return EMPTY_STATE;
}

function writePersistedState(next: PersistedCartState): void {
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // Ignore storage quota or privacy-mode errors gracefully
    }
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cachedRaw = undefined;
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
    }
  };
}

interface CartContextValue {
  entries: CartItemEntry[];
  items: ResolvedCartItem[];
  itemCount: number;
  subtotal: number;
  meetsMinimumOrder: boolean;
  missingUnitsForMinimum: number;
  selectedRegionId: string;
  setSelectedRegionId: (regionId: string) => void;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (itemId: number, delta?: number) => void;
  updateQuantity: (itemId: number, quantity: number) => void;
  removeItem: (itemId: number) => void;
  clearCart: () => void;
  getItemQuantity: (itemId: number) => number;
  recentOrders: RecentOrderEntry[];
  latestOrder: RecentOrderEntry | null;
  rememberOrder: (order: RecentOrderEntry) => void;
  forgetOrder: (code: string) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const persisted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const totals = useMemo(
    () => calculateCartTotals(persisted.entries, persisted.regionId),
    [persisted.entries, persisted.regionId]
  );

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const toggleDrawer = useCallback(
    () => setIsDrawerOpen((prev) => !prev),
    []
  );

  const setSelectedRegionId = useCallback((regionId: string) => {
    const current = getClientSnapshot();
    if (current.regionId === regionId) return;
    writePersistedState({ ...current, regionId });
  }, []);

  const addItem = useCallback((itemId: number, delta = 1) => {
    const menuItem = MENU_ITEMS.find((candidate) => candidate.id === itemId);
    if (!menuItem || menuItem.comingSoon) return;
    const step = Math.floor(delta);
    if (step <= 0) return;
    const current = getClientSnapshot();
    const existing = current.entries.find((entry) => entry.itemId === itemId);
    const entries = existing
      ? current.entries.map((entry) =>
          entry.itemId === itemId
            ? {
                ...entry,
                quantity: Math.max(MIN_QUANTITY_PER_FLAVOR, entry.quantity + step),
              }
            : entry
        )
      : [
          ...current.entries,
          { itemId, quantity: Math.max(MIN_QUANTITY_PER_FLAVOR, step) },
        ];
    writePersistedState({ ...current, entries });
  }, []);

  const updateQuantity = useCallback((itemId: number, quantity: number) => {
    const menuItem = MENU_ITEMS.find((candidate) => candidate.id === itemId);
    const current = getClientSnapshot();
    const normalized = Math.floor(quantity);
    if (!menuItem || menuItem.comingSoon || normalized < MIN_QUANTITY_PER_FLAVOR) {
      const entries = current.entries.filter((entry) => entry.itemId !== itemId);
      writePersistedState({ ...current, entries });
      return;
    }
    const entries = current.entries.some((entry) => entry.itemId === itemId)
      ? current.entries.map((entry) =>
          entry.itemId === itemId ? { ...entry, quantity: normalized } : entry
        )
      : [...current.entries, { itemId, quantity: normalized }];
    writePersistedState({ ...current, entries });
  }, []);

  const removeItem = useCallback((itemId: number) => {
    const current = getClientSnapshot();
    const entries = current.entries.filter((entry) => entry.itemId !== itemId);
    writePersistedState({ ...current, entries });
  }, []);

  const clearCart = useCallback(() => {
    const current = getClientSnapshot();
    writePersistedState({ ...current, entries: [] });
  }, []);

  const getItemQuantity = useCallback(
    (itemId: number) => {
      const entry = persisted.entries.find((item) => item.itemId === itemId);
      return entry ? entry.quantity : 0;
    },
    [persisted.entries]
  );

  const rememberOrder = useCallback((order: RecentOrderEntry) => {
    const current = getClientSnapshot();
    const deduped = current.recentOrders.filter(
      (existing) => existing.code !== order.code
    );
    const nextRecent = [order, ...deduped].slice(0, MAX_RECENT_ORDERS);
    writePersistedState({ ...current, recentOrders: nextRecent });
  }, []);

  const forgetOrder = useCallback((code: string) => {
    const current = getClientSnapshot();
    const nextRecent = current.recentOrders.filter(
      (existing) => existing.code !== code
    );
    writePersistedState({ ...current, recentOrders: nextRecent });
  }, []);

  const latestOrder = persisted.recentOrders[0] ?? null;
  const meetsMinimumOrder = totals.itemCount >= MIN_ORDER_TOTAL_UNITS;
  const missingUnitsForMinimum = Math.max(
    0,
    MIN_ORDER_TOTAL_UNITS - totals.itemCount
  );

  const value = useMemo<CartContextValue>(
    () => ({
      entries: persisted.entries,
      items: totals.items,
      itemCount: totals.itemCount,
      subtotal: totals.subtotal,
      meetsMinimumOrder,
      missingUnitsForMinimum,
      selectedRegionId: persisted.regionId,
      setSelectedRegionId,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemQuantity,
      recentOrders: persisted.recentOrders,
      latestOrder,
      rememberOrder,
      forgetOrder,
    }),
    [
      persisted.entries,
      persisted.regionId,
      persisted.recentOrders,
      totals.items,
      totals.itemCount,
      totals.subtotal,
      meetsMinimumOrder,
      missingUnitsForMinimum,
      setSelectedRegionId,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemQuantity,
      latestOrder,
      rememberOrder,
      forgetOrder,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
