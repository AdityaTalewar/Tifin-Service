import { describe, expect, it } from 'vitest';
import {
  FREE_DELIVERY_THRESHOLD_USD,
  MENU_ITEMS,
  STANDARD_DELIVERY_FEE_USD,
  calculateOrderSummary,
  filterMenuItems,
} from '../server/data';

describe('menu filtering and server-side order calculation', () => {
  it('filters dishes by category and vegan dietary filter', () => {
    const north = filterMenuItems(MENU_ITEMS, { category: 'north' });
    expect(north.length).toBeGreaterThan(0);
    expect(north.every((item) => item.category === 'north')).toBe(true);

    const vegan = filterMenuItems(MENU_ITEMS, { category: 'vegan' });
    expect(vegan.length).toBeGreaterThan(0);
    expect(vegan.every((item) => item.isVegan)).toBe(true);
  });

  it('filters dishes by search keyword across ingredients and descriptions', () => {
    const coconutResults = filterMenuItems(MENU_ITEMS, { search: 'coconut' });
    expect(coconutResults.some((d) => d.id === 'malabar-coconut-curry')).toBe(true);

    const emptyResults = filterMenuItems(MENU_ITEMS, { search: 'nonexistent-ingredient-xyz' });
    expect(emptyResults).toEqual([]);
  });

  it('computes authoritative order subtotal, delivery fee, and total', () => {
    // Under free delivery threshold ($14.50 < $30.00)
    const singleOrder = calculateOrderSummary([{ itemId: 'dal-tadka-phulka', quantity: 1 }]);
    expect(singleOrder.subtotalUsd).toBe(14.5);
    expect(singleOrder.deliveryFeeUsd).toBe(STANDARD_DELIVERY_FEE_USD);
    expect(singleOrder.totalUsd).toBe(18.0);

    // Over free delivery threshold (2 * $17.00 = $34.00 >= $30.00)
    const freeDeliveryOrder = calculateOrderSummary([
      { itemId: 'charred-paneer-makhani', quantity: 1 },
      { itemId: 'charred-paneer-makhani', quantity: 1 },
    ]);
    expect(freeDeliveryOrder.subtotalUsd).toBeGreaterThanOrEqual(FREE_DELIVERY_THRESHOLD_USD);
    expect(freeDeliveryOrder.deliveryFeeUsd).toBe(0);
    expect(freeDeliveryOrder.totalUsd).toBe(34.0);
  });

  it('rejects unknown item IDs, empty orders, and invalid quantities', () => {
    expect(() => calculateOrderSummary([])).toThrow();
    expect(() =>
      calculateOrderSummary([{ itemId: 'unknown-dish', quantity: 1 }])
    ).toThrow(/Unknown menu item/);
    expect(() =>
      calculateOrderSummary([{ itemId: 'dal-tadka-phulka', quantity: 0 }])
    ).toThrow(/Invalid quantity/);
    expect(() =>
      calculateOrderSummary([{ itemId: 'dal-tadka-phulka', quantity: 1.5 }])
    ).toThrow(/Invalid quantity/);
  });
});
