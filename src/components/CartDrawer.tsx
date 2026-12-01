import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { FREE_DELIVERY_THRESHOLD, useCart } from '../contexts/CartContext';
import type { DeliverySlot, PaymentMethod } from '../types/tiffin';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const DELIVERY_SLOTS: DeliverySlot[] = [
  '12:00 PM - 12:45 PM',
  '1:00 PM - 1:45 PM',
  '7:30 PM - 8:15 PM',
];

const PAYMENT_METHODS: PaymentMethod[] = ['Cash on Delivery', 'UPI on Delivery'];

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { user } = useAuth();
  const {
    items,
    subtotalUsd,
    deliveryFeeUsd,
    totalUsd,
    isSubmittingOrder,
    orderError,
    confirmedOrder,
    updateItemQuantity,
    removeItem,
    submitOrder,
    clearConfirmedOrder,
  } = useCart();

  const [customerName, setCustomerName] = useState(user?.name ?? '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [deliverySlot, setDeliverySlot] = useState<DeliverySlot>(DELIVERY_SLOTS[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PAYMENT_METHODS[0]);

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (user?.name && !customerName) {
      setCustomerName(user.name);
    }
  }, [user, customerName]);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitOrder({
      customerName,
      customerPhone,
      deliveryAddress,
      postalCode,
      deliverySlot,
      paymentMethod,
    });
  };

  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - subtotalUsd);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-dialog-title"
        className="flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-[#E4E1DA] bg-[#FAF9F6] p-6 text-[#181715] shadow-xl dark:border-[#2A2F2C] dark:bg-[#0F1110] dark:text-[#F4F3EE]"
      >
        <div className="flex items-center justify-between border-b border-[#E4E1DA] pb-4 dark:border-[#2A2F2C]">
          <h2 id="cart-dialog-title" className="font-display text-2xl font-semibold">
            {confirmedOrder ? 'Order Confirmed' : 'Your Meal Bag'}
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close meal bag"
            className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-[#E4E1DA] text-[#181715] hover:bg-[#F2F0EC] dark:border-[#2A2F2C] dark:text-[#F4F3EE] dark:hover:bg-[#171A18]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-xl border border-[#1B4D3E]/30 bg-white p-5 dark:border-[#6EE7B7]/30 dark:bg-[#171A18]">
              <div className="flex items-center gap-2.5 text-[#1B4D3E] dark:text-[#6EE7B7]">
                <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                <p className="text-sm font-semibold">{confirmedOrder.status}</p>
              </div>
              <p className="mt-2 font-mono text-lg font-semibold">
                Order #{confirmedOrder.orderNumber}
              </p>
              <p className="mt-1 text-xs text-[#54504A] dark:text-[#B5B9B4]">
                Dispatch window: {confirmedOrder.deliverySlot} · {confirmedOrder.paymentMethod}
              </p>

              <ul className="mt-4 space-y-2 border-t border-[#E4E1DA] pt-4 text-xs dark:border-[#2A2F2C]">
                {confirmedOrder.items.map((line) => (
                  <li key={line.itemId} className="flex justify-between gap-2">
                    <span>
                      {line.quantity} × {line.name}
                    </span>
                    <span className="font-mono tabular-nums">${line.lineTotalUsd.toFixed(2)}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-1 border-t border-[#E4E1DA] pt-3 text-xs dark:border-[#2A2F2C]">
                <div className="flex justify-between">
                  <span className="text-[#54504A] dark:text-[#B5B9B4]">Subtotal</span>
                  <span className="font-mono tabular-nums">${confirmedOrder.subtotalUsd.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#54504A] dark:text-[#B5B9B4]">Delivery</span>
                  <span className="font-mono tabular-nums">
                    {confirmedOrder.deliveryFeeUsd === 0
                      ? 'Free'
                      : `$${confirmedOrder.deliveryFeeUsd.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between pt-1 text-sm font-semibold">
                  <span>Total Due on Delivery</span>
                  <span className="font-mono tabular-nums">${confirmedOrder.totalUsd.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                clearConfirmedOrder();
                onClose();
              }}
              className="min-h-11 w-full cursor-pointer rounded-lg bg-[#1B4D3E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#143B2F] dark:bg-[#2A6F5A] dark:hover:bg-[#235D4B]"
            >
              Return to Menu
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="mt-12 text-center">
            <p className="font-display text-xl font-semibold">Your dabba bag is empty</p>
            <p className="mt-2 text-sm text-[#54504A] dark:text-[#B5B9B4]">
              Add a regional tiffin box or weekly meal plan to schedule your delivery.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 min-h-11 cursor-pointer rounded-lg bg-[#1B4D3E] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#143B2F] dark:bg-[#2A6F5A] dark:hover:bg-[#235D4B]"
            >
              Browse Today’s Menu
            </button>
          </div>
        ) : (
          <div className="mt-5 flex flex-1 flex-col justify-between gap-6">
            <div>
              <p className="text-xs text-[#54504A] dark:text-[#B5B9B4]">
                {remainingForFreeDelivery > 0
                  ? `Add $${remainingForFreeDelivery.toFixed(2)} more for free courier delivery ($${FREE_DELIVERY_THRESHOLD.toFixed(2)} threshold).`
                  : 'Complimentary courier delivery unlocked.'}
              </p>

              <ul className="mt-4 divide-y divide-[#E4E1DA] border-y border-[#E4E1DA] dark:divide-[#2A2F2C] dark:border-[#2A2F2C]">
                {items.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-3.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{item.name}</p>
                      <p className="mt-0.5 font-mono text-xs tabular-nums text-[#54504A] dark:text-[#B5B9B4]">
                        ${item.priceUsd.toFixed(2)} each
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateItemQuantity(item.id, -1)}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#D4D0C7] bg-white hover:bg-[#F2F0EC] dark:border-[#2A2F2C] dark:bg-[#171A18] dark:hover:bg-[#1F2320]"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span
                        className="w-7 text-center font-mono text-sm font-medium tabular-nums"
                        aria-label={`Quantity ${item.quantity}`}
                      >
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateItemQuantity(item.id, 1)}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#D4D0C7] bg-white hover:bg-[#F2F0EC] dark:border-[#2A2F2C] dark:bg-[#171A18] dark:hover:bg-[#1F2320]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="ml-1 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md text-[#54504A] hover:text-red-700 dark:text-[#B5B9B4] dark:hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Totals Summary */}
              <div className="mt-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-[#54504A] dark:text-[#B5B9B4]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">${subtotalUsd.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#54504A] dark:text-[#B5B9B4]">
                  <span>Courier Delivery</span>
                  <span className="font-mono tabular-nums">
                    {deliveryFeeUsd === 0 ? 'Free' : `$${deliveryFeeUsd.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#E4E1DA] pt-2 text-base font-semibold dark:border-[#2A2F2C]">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">${totalUsd.toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* Delivery Verification Form */}
            <form onSubmit={handleCheckout} className="space-y-3.5 border-t border-[#E4E1DA] pt-5 dark:border-[#2A2F2C]">
              <h3 className="text-sm font-semibold">Delivery & Payment Details</h3>

              <div>
                <label htmlFor="order-name" className="block text-xs font-medium">
                  Recipient Name
                </label>
                <input
                  id="order-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Vikram Mehta"
                  className="mt-1 min-h-11 w-full rounded-lg border border-[#D4D0C7] bg-white px-3 text-sm dark:border-[#2A2F2C] dark:bg-[#171A18]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="order-phone" className="block text-xs font-medium">
                    Phone Number
                  </label>
                  <input
                    id="order-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+1 415 555 0142"
                    className="mt-1 min-h-11 w-full rounded-lg border border-[#D4D0C7] bg-white px-3 text-sm dark:border-[#2A2F2C] dark:bg-[#171A18]"
                  />
                </div>
                <div>
                  <label htmlFor="order-postal" className="block text-xs font-medium">
                    Postal / PIN Code
                  </label>
                  <input
                    id="order-postal"
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="94107"
                    className="mt-1 min-h-11 w-full rounded-lg border border-[#D4D0C7] bg-white px-3 text-sm dark:border-[#2A2F2C] dark:bg-[#171A18]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="order-address" className="block text-xs font-medium">
                  Street Address & Apartment
                </label>
                <input
                  id="order-address"
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="420 Howard St, Suite 300"
                  className="mt-1 min-h-11 w-full rounded-lg border border-[#D4D0C7] bg-white px-3 text-sm dark:border-[#2A2F2C] dark:bg-[#171A18]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="order-slot" className="block text-xs font-medium">
                    Dispatch Slot
                  </label>
                  <select
                    id="order-slot"
                    value={deliverySlot}
                    onChange={(e) => setDeliverySlot(e.target.value as DeliverySlot)}
                    className="mt-1 min-h-11 w-full rounded-lg border border-[#D4D0C7] bg-white px-2.5 text-xs dark:border-[#2A2F2C] dark:bg-[#171A18]"
                  >
                    {DELIVERY_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="order-payment" className="block text-xs font-medium">
                    Payment on Arrival
                  </label>
                  <select
                    id="order-payment"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="mt-1 min-h-11 w-full rounded-lg border border-[#D4D0C7] bg-white px-2.5 text-xs dark:border-[#2A2F2C] dark:bg-[#171A18]"
                  >
                    {PAYMENT_METHODS.map((method) => (
                      <option key={method} value={method}>
                        {method}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {orderError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-300 bg-red-50 p-3 text-xs text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
                >
                  {orderError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmittingOrder}
                className="min-h-11 w-full cursor-pointer rounded-lg bg-[#1B4D3E] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#143B2F] disabled:opacity-60 dark:bg-[#2A6F5A] dark:hover:bg-[#235D4B]"
              >
                {isSubmittingOrder
                  ? 'Confirming with Kitchen...'
                  : `Confirm Tiffin Order · $${totalUsd.toFixed(2)}`}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
