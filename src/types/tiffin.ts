export type MenuCategory = 'all' | 'north' | 'coastal' | 'thali' | 'vegan';
export type SpiceLevel = 'Mild' | 'Medium' | 'Rich Spice';
export type ThemeMode = 'light' | 'dark';

export interface MenuItem {
  id: string;
  name: string;
  region: string;
  category: Exclude<MenuCategory, 'all'>;
  description: string;
  ingredients: string[];
  priceUsd: number;
  calories: number;
  proteinGrams: number;
  spiceLevel: SpiceLevel;
  isVegan: boolean;
  isGlutenFree: boolean;
  imageUrl: string;
  imageAlt: string;
  prepLeadNote: string;
}

export interface TiffinPlan {
  id: string;
  name: string;
  cadence: string;
  mealsIncluded: string;
  priceUsd: number;
  savingsNote: string;
  highlights: string[];
}

export interface UserPreferences {
  theme: ThemeMode;
  reducedMotion: boolean;
  spicePreference: SpiceLevel;
  dietaryNotes: string;
  updatedAt: string;
}

export interface UserPublic {
  id: string;
  name: string;
  email: string;
  preferences: UserPreferences;
  createdAt: string;
}

export interface CartItem {
  id: string;
  name: string;
  priceUsd: number;
  quantity: number;
  kind: 'dish' | 'plan';
  imageUrl?: string;
}

export type DeliverySlot =
  | '12:00 PM - 12:45 PM'
  | '1:00 PM - 1:45 PM'
  | '7:30 PM - 8:15 PM';

export type PaymentMethod = 'Cash on Delivery' | 'UPI on Delivery';

export interface OrderLineItem {
  itemId: string;
  name: string;
  unitPriceUsd: number;
  quantity: number;
  lineTotalUsd: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  postalCode: string;
  deliverySlot: DeliverySlot;
  paymentMethod: PaymentMethod;
  items: OrderLineItem[];
  subtotalUsd: number;
  deliveryFeeUsd: number;
  totalUsd: number;
  status: string;
  createdAt: string;
}
