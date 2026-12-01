import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type {
  CartItem,
  DeliverySlot,
  MenuItem,
  OrderRecord,
  PaymentMethod,
  TiffinPlan,
} from '../types/tiffin';
import { ApiRequestError, apiFetch } from '../utils/api';
import { useAuth } from './AuthContext';

export const FREE_DELIVERY_THRESHOLD = 30;
export const STANDARD_DELIVERY_FEE = 3.5;

interface CheckoutPayload {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  postalCode: string;
  deliverySlot: DeliverySlot;
  paymentMethod: PaymentMethod;
}

interface CartContextValue {
  items: CartItem[];
  totalQuantity: number;
  subtotalUsd: number;
  deliveryFeeUsd: number;
  totalUsd: number;
  isSubmittingOrder: boolean;
  orderError: string | null;
  confirmedOrder: OrderRecord | null;
  bagAnnouncement: string;
  addDishToBag: (dish: MenuItem) => void;
  addPlanToBag: (plan: TiffinPlan) => void;
  updateItemQuantity: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  submitOrder: (details: CheckoutPayload) => Promise<boolean>;
  clearConfirmedOrder: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [bagAnnouncement, setBagAnnouncement] = useState('');
  const { accessToken, refreshOrders } = useAuth();

  const addDishToBag = useCallback((dish: MenuItem) => {
    setConfirmedOrder(null);
    setOrderError(null);
    setItems((prev) => {
      const existing = prev.find((i) => i.id === dish.id);
      if (existing) {
        return prev.map((i) =>
          i.id === dish.id ? { ...i, quantity: Math.min(20, i.quantity + 1) } : i
        );
      }
      return [
        ...prev,
        {
          id: dish.id,
          name: dish.name,
          priceUsd: dish.priceUsd,
          quantity: 1,
          kind: 'dish',
          imageUrl: dish.imageUrl,
        },
      ];
    });
    setBagAnnouncement(`${dish.name} added to meal bag.`);
  }, []);

  const addPlanToBag = useCallback((plan: TiffinPlan) => {
    setConfirmedOrder(null);
    setOrderError(null);
    setItems((prev) => {
      const existing = prev.find((i) => i.id === plan.id);
      if (existing) {
        return prev.map((i) =>
          i.id === plan.id ? { ...i, quantity: Math.min(10, i.quantity + 1) } : i
        );
      }
      return [
        ...prev,
        {
          id: plan.id,
          name: `${plan.name} (Weekly Plan)`,
          priceUsd: plan.priceUsd,
          quantity: 1,
          kind: 'plan',
        },
      ];
    });
    setBagAnnouncement(`${plan.name} added to meal bag.`);
  }, []);

  const updateItemQuantity = useCallback((id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const totals = useMemo(() => {
    const subtotalCents = items.reduce(
      (sum, item) => sum + Math.round(item.priceUsd * 100) * item.quantity,
      0
    );
    const subtotalUsd = Number((subtotalCents / 100).toFixed(2));
    const deliveryFeeUsd =
      items.length === 0 || subtotalUsd >= FREE_DELIVERY_THRESHOLD ? 0 : STANDARD_DELIVERY_FEE;
    const totalUsd = Number((subtotalUsd + deliveryFeeUsd).toFixed(2));
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    return { subtotalUsd, deliveryFeeUsd, totalUsd, totalQuantity };
  }, [items]);

  const submitOrder = useCallback(
    async (details: CheckoutPayload): Promise<boolean> => {
      if (items.length === 0) {
        setOrderError('Your meal bag is empty. Add a tiffin box or weekly plan first.');
        return false;
      }
      setIsSubmittingOrder(true);
      setOrderError(null);

      try {
        const res = await apiFetch<{ order: OrderRecord }>('/api/orders', {
          method: 'POST',
          token: accessToken,
          body: {
            ...details,
            items: items.map((i) => ({ itemId: i.id, quantity: i.quantity })),
          },
        });
        setConfirmedOrder(res.order);
        setItems([]);
        setBagAnnouncement(`Order ${res.order.orderNumber} confirmed.`);
        if (accessToken) {
          await refreshOrders();
        }
        return true;
      } catch (error) {
        setOrderError(
          error instanceof ApiRequestError
            ? error.message
            : 'Unable to submit your tiffin order right now.'
        );
        return false;
      } finally {
        setIsSubmittingOrder(false);
      }
    },
    [accessToken, items, refreshOrders]
  );

  const clearConfirmedOrder = useCallback(() => {
    setConfirmedOrder(null);
    setOrderError(null);
  }, []);

  return (
    <CartContext.Provider
      value={{
        items,
        totalQuantity: totals.totalQuantity,
        subtotalUsd: totals.subtotalUsd,
        deliveryFeeUsd: totals.deliveryFeeUsd,
        totalUsd: totals.totalUsd,
        isSubmittingOrder,
        orderError,
        confirmedOrder,
        bagAnnouncement,
        addDishToBag,
        addPlanToBag,
        updateItemQuantity,
        removeItem,
        submitOrder,
        clearConfirmedOrder,
      }}
    >
      {children}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {bagAnnouncement}
      </div>
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
