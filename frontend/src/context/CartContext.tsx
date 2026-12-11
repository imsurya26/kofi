import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, MenuItem } from '@/types/kofi';

export const KOFI_TAX_RATE = 0.08;
const MAX_ITEM_QUANTITY = 20;
const CART_STORAGE_KEY = 'kofi-pickup-tray';

export interface AddToCartInput {
  menuItem: MenuItem;
  sizeLabel?: string;
  milkOption?: string;
  quantity?: number;
  openDrawer?: boolean;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  tax: number;
  total: number;
  drawerOpen: boolean;
  lastAddedAnnouncement: string;
  setDrawerOpen: (open: boolean) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (input: AddToCartInput) => void;
  updateQty: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function makeItemKey(
  itemId: string,
  sizeLabel?: string,
  milkOption?: string,
): string {
  return `${itemId}::${sizeLabel ?? ''}::${milkOption ?? ''}`;
}

function loadInitialCart(): CartItem[] {
  if (typeof window === 'undefined') {
    return [];
  }
  try {
    const raw = window.sessionStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartItem =>
        typeof entry === 'object' &&
        entry !== null &&
        typeof (entry as CartItem).key === 'string' &&
        typeof (entry as CartItem).unitPrice === 'number' &&
        typeof (entry as CartItem).quantity === 'number' &&
        (entry as CartItem).quantity > 0 &&
        typeof (entry as CartItem).menuItem?.id === 'string',
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadInitialCart);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastAddedAnnouncement, setLastAddedAnnouncement] = useState('');

  useEffect(() => {
    try {
      window.sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage write issues cleanly.
    }
  }, [items]);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const addItem = useCallback(
    ({
      menuItem,
      sizeLabel,
      milkOption,
      quantity = 1,
      openDrawer: shouldOpenDrawer = false,
    }: AddToCartInput) => {
      const safeQty = Math.max(1, Math.min(MAX_ITEM_QUANTITY, Math.round(quantity)));

      let resolvedSizeLabel: string | undefined;
      let sizeDelta = 0;

      if (menuItem.sizes && menuItem.sizes.length > 0) {
        const matched = sizeLabel
          ? menuItem.sizes.find(
              (s) => s.label.toLowerCase() === sizeLabel.toLowerCase(),
            )
          : menuItem.sizes[0];
        const chosenSize = matched ?? menuItem.sizes[0];
        resolvedSizeLabel = chosenSize.label;
        sizeDelta = chosenSize.priceDelta;
      }

      let resolvedMilkOption: string | undefined;
      if (menuItem.milkOptions && menuItem.milkOptions.length > 0 && milkOption) {
        const matchedMilk = menuItem.milkOptions.find(
          (opt) => opt.toLowerCase() === milkOption.toLowerCase(),
        );
        resolvedMilkOption = matchedMilk ?? milkOption;
      }

      const unitPriceCents = Math.round((menuItem.price + sizeDelta) * 100);
      const unitPrice = unitPriceCents / 100;
      const key = makeItemKey(menuItem.id, resolvedSizeLabel, resolvedMilkOption);

      setItems((prev) => {
        const existingIndex = prev.findIndex((entry) => entry.key === key);
        if (existingIndex === -1) {
          return [
            ...prev,
            {
              key,
              menuItem,
              sizeLabel: resolvedSizeLabel,
              milkOption: resolvedMilkOption,
              unitPrice,
              quantity: safeQty,
            },
          ];
        }

        return prev.map((entry, idx) =>
          idx === existingIndex
            ? {
                ...entry,
                quantity: Math.min(MAX_ITEM_QUANTITY, entry.quantity + safeQty),
              }
            : entry,
        );
      });

      const detailParts = [resolvedSizeLabel, resolvedMilkOption]
        .filter(Boolean)
        .join(', ');
      setLastAddedAnnouncement(
        `Added ${menuItem.name}${detailParts ? ` (${detailParts})` : ''} to pickup tray.`,
      );

      if (shouldOpenDrawer) {
        setDrawerOpen(true);
      }
    },
    [],
  );

  const updateQty = useCallback((key: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => item.key !== key);
      }
      const clamped = Math.min(MAX_ITEM_QUANTITY, Math.round(quantity));
      return prev.map((item) =>
        item.key === key ? { ...item, quantity: clamped } : item,
      );
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totals = useMemo(() => {
    let itemCount = 0;
    let subtotalCents = 0;

    for (const item of items) {
      itemCount += item.quantity;
      subtotalCents += Math.round(item.unitPrice * 100) * item.quantity;
    }

    const taxCents = Math.round(subtotalCents * KOFI_TAX_RATE);
    const totalCents = subtotalCents + taxCents;

    return {
      itemCount,
      subtotal: subtotalCents / 100,
      tax: taxCents / 100,
      total: totalCents / 100,
    };
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount: totals.itemCount,
      subtotal: totals.subtotal,
      tax: totals.tax,
      total: totals.total,
      drawerOpen,
      lastAddedAnnouncement,
      setDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQty,
      removeItem,
      clearCart,
    }),
    [
      items,
      totals,
      drawerOpen,
      lastAddedAnnouncement,
      openDrawer,
      closeDrawer,
      addItem,
      updateQty,
      removeItem,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider.');
  }
  return ctx;
}
