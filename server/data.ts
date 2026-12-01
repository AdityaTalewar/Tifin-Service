import type {
  DeliverySlot,
  MenuCategory,
  MenuItem,
  OrderItemInput,
  OrderLineItem,
  PaymentMethod,
  TiffinPlan,
} from './types.ts';

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'dal-tadka-phulka',
    name: 'Heirloom Dal Tadka & Phulka Box',
    region: 'Awadh Home Kitchen',
    category: 'north',
    description:
      'Slow-simmered toor and masoor lentils tempered with roasted garlic, cumin seeds, and crisp curry leaves, paired with four hand-puffed whole wheat phulkas.',
    ingredients: ['Heirloom Toor Dal', 'Whole Wheat Flour', 'A2 Desi Ghee', 'Curry Leaves', 'Cumin'],
    priceUsd: 14.5,
    calories: 560,
    proteinGrams: 22,
    spiceLevel: 'Mild',
    isVegan: false,
    isGlutenFree: false,
    imageUrl: '/src/assets/images/dish_dal_tadka_1796118577997.jpg',
    imageAlt: 'Smoky yellow heirloom dal tadka tempered with cumin and roasted garlic beside folded phulka rotis on limestone.',
    prepLeadNote: 'Tempered fresh at 10:45 AM',
  },
  {
    id: 'charred-paneer-makhani',
    name: 'Charred Paneer Tikka Makhani Dabba',
    region: 'Old Delhi Kitchen',
    category: 'north',
    description:
      'Tandoor-blistered malai paneer simmered in velvety heirloom tomato and toasted cashew gravy with saffron jeera pulao and pickled pearl onions.',
    ingredients: ['Artisanal Paneer', 'Vine Tomatoes', 'Cashews', 'Kasuri Methi', 'Aged Basmati'],
    priceUsd: 17.0,
    calories: 690,
    proteinGrams: 28,
    spiceLevel: 'Medium',
    isVegan: false,
    isGlutenFree: true,
    imageUrl: '/src/assets/images/dish_paneer_tikka_1796118578034.jpg',
    imageAlt: 'Char-grilled paneer tikka cubes in rich tomato cashew makhani gravy garnished with coriander in a ceramic bowl.',
    prepLeadNote: '90-minute slow simmer',
  },
  {
    id: 'malabar-coconut-curry',
    name: 'Malabar Roasted Coconut Curry & Matta Rice',
    region: 'Kozhikode Coastal',
    category: 'coastal',
    description:
      'Heirloom vegetables and tender chickpeas braised in stone-ground roasted coconut, Tellicherry black pepper, and tamarind, served with red matta rice.',
    ingredients: ['Roasted Coconut', 'Red Matta Rice', 'Tellicherry Pepper', 'Drumsticks', 'Mustard Seeds'],
    priceUsd: 15.5,
    calories: 540,
    proteinGrams: 18,
    spiceLevel: 'Rich Spice',
    isVegan: true,
    isGlutenFree: true,
    imageUrl: '/src/assets/images/dish_malabar_curry_1796118578892.jpg',
    imageAlt: 'Golden Malabar vegetable and coconut curry topped with tempered curry leaves alongside steamed red matta rice.',
    prepLeadNote: '100% Plant-based & Gluten-free',
  },
  {
    id: 'executive-gharana-thali',
    name: 'Complete Executive Four-Tier Tiffin',
    region: 'Pune & Mumbai Daily',
    category: 'thali',
    description:
      'Our signature four-compartment steel dabba: palak paneer, cumin-roasted baby potatoes, cooling mint-cucumber raita, house mango pickle, and three soft chapatis.',
    ingredients: ['Baby Spinach', 'Cottage Cheese', 'Mint Raita', 'Sun-Cured Mango Pickle', 'Stone-Milled Wheat'],
    priceUsd: 19.0,
    calories: 740,
    proteinGrams: 30,
    spiceLevel: 'Medium',
    isVegan: false,
    isGlutenFree: false,
    imageUrl: '/src/assets/images/dish_thali_feast_1796118580869.jpg',
    imageAlt: 'Four-compartment steel tiffin filled with palak paneer, cumin potatoes, cucumber raita, mango pickle, and stacked chapatis.',
    prepLeadNote: 'Packed in thermal steel dabba',
  },
];

export const TIFFIN_PLANS: TiffinPlan[] = [
  {
    id: 'plan-weekday-lunch',
    name: 'Weekday Lunch Dabba',
    cadence: 'Mon–Fri · 5 Hot Meals / Week',
    mealsIncluded: 'Rotating regional curry, dal, 3 rotis, rice & raita',
    priceUsd: 72.0,
    savingsNote: 'Save $13/week vs single orders',
    highlights: [
      'Delivered hot between 12:00 PM – 12:45 PM',
      'Zero single-use plastic (reusable steel tiffin exchange)',
      'Pause or skip any morning before 8:00 AM',
    ],
  },
  {
    id: 'plan-full-day-duo',
    name: 'Lunch & Dinner Balanced Plan',
    cadence: 'Mon–Sat · 12 Meals / Week',
    mealsIncluded: 'Distinct midday lunch thali + lighter evening supper box',
    priceUsd: 158.0,
    savingsNote: 'Save $32/week vs single orders',
    highlights: [
      'Customizable spice & vegan swaps per day',
      'Priority courier dispatch in insulated carriers',
      'Includes weekend special coastal feast',
    ],
  },
  {
    id: 'plan-family-table',
    name: 'Family Four-Portion Tiffin',
    cadence: 'Mon–Fri · Feeds 3–4 Daily',
    mealsIncluded: 'Generous copper-pot mains, 12 phulkas, rice & accompaniments',
    priceUsd: 210.0,
    savingsNote: 'Best value for households',
    highlights: [
      'Dedicated kitchen steward for dietary notes',
      'Kid-friendly mild spice compartments available',
      'Complimentary delivery across all zones',
    ],
  },
];

export const FREE_DELIVERY_THRESHOLD_USD = 30.0;
export const STANDARD_DELIVERY_FEE_USD = 3.5;

export const ALLOWED_DELIVERY_SLOTS: readonly DeliverySlot[] = [
  '12:00 PM - 12:45 PM',
  '1:00 PM - 1:45 PM',
  '7:30 PM - 8:15 PM',
] as const;

export const ALLOWED_PAYMENT_METHODS: readonly PaymentMethod[] = [
  'Cash on Delivery',
  'UPI on Delivery',
] as const;

/**
 * Filters menu items by category, vegan flag, and optional search string.
 */
export function filterMenuItems(
  items: MenuItem[],
  options: { category?: MenuCategory; search?: string } = {}
): MenuItem[] {
  const category = options.category ?? 'all';
  const search = (options.search ?? '').trim().toLowerCase();

  return items.filter((item) => {
    if (category === 'vegan' && !item.isVegan) {
      return false;
    }
    if (category !== 'all' && category !== 'vegan' && item.category !== category) {
      return false;
    }
    if (search.length > 0) {
      const haystack = `${item.name} ${item.region} ${item.description} ${item.ingredients.join(' ')}`.toLowerCase();
      return haystack.includes(search);
    }
    return true;
  });
}

export interface OrderCalculationResult {
  lineItems: OrderLineItem[];
  subtotalUsd: number;
  deliveryFeeUsd: number;
  totalUsd: number;
}

/**
 * Computes authoritative order pricing strictly on the server from catalog prices.
 * Rejects empty carts, invalid quantities, or unknown item IDs.
 */
export function calculateOrderSummary(
  requestedItems: OrderItemInput[],
  catalog: MenuItem[] = MENU_ITEMS,
  plans: TiffinPlan[] = TIFFIN_PLANS
): OrderCalculationResult {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    throw new Error('At least one tiffin item or plan is required to place an order.');
  }
  if (requestedItems.length > 25) {
    throw new Error('Order cannot exceed 25 distinct line items.');
  }

  const catalogById = new Map<string, { name: string; priceUsd: number }>();
  for (const dish of catalog) {
    catalogById.set(dish.id, { name: dish.name, priceUsd: dish.priceUsd });
  }
  for (const plan of plans) {
    catalogById.set(plan.id, { name: `${plan.name} (Weekly Plan)`, priceUsd: plan.priceUsd });
  }

  const consolidated = new Map<string, number>();
  for (const entry of requestedItems) {
    if (!entry || typeof entry.itemId !== 'string' || !catalogById.has(entry.itemId)) {
      throw new Error(`Unknown menu item: ${String(entry?.itemId ?? 'missing')}`);
    }
    if (
      typeof entry.quantity !== 'number' ||
      !Number.isInteger(entry.quantity) ||
      entry.quantity < 1 ||
      entry.quantity > 20
    ) {
      throw new Error(`Invalid quantity for item ${entry.itemId}. Must be an integer between 1 and 20.`);
    }
    const nextQty = (consolidated.get(entry.itemId) ?? 0) + entry.quantity;
    if (nextQty > 20) {
      throw new Error(`Maximum quantity per item is 20 (${entry.itemId}).`);
    }
    consolidated.set(entry.itemId, nextQty);
  }

  const lineItems: OrderLineItem[] = [];
  let subtotalCents = 0;

  for (const [itemId, quantity] of consolidated.entries()) {
    const item = catalogById.get(itemId)!;
    const unitCents = Math.round(item.priceUsd * 100);
    const lineCents = unitCents * quantity;
    subtotalCents += lineCents;
    lineItems.push({
      itemId,
      name: item.name,
      unitPriceUsd: item.priceUsd,
      quantity,
      lineTotalUsd: Number((lineCents / 100).toFixed(2)),
    });
  }

  const subtotalUsd = Number((subtotalCents / 100).toFixed(2));
  const deliveryFeeUsd =
    subtotalUsd >= FREE_DELIVERY_THRESHOLD_USD ? 0 : STANDARD_DELIVERY_FEE_USD;
  const totalUsd = Number((subtotalUsd + deliveryFeeUsd).toFixed(2));

  return {
    lineItems,
    subtotalUsd,
    deliveryFeeUsd,
    totalUsd,
  };
}
