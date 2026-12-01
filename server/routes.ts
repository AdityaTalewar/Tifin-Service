import crypto from 'node:crypto';
import express, { type Request, type Response } from 'express';
import {
  checkAuthRateLimit,
  hashPassword,
  optionalAuth,
  requireAuth,
  revokeAccessToken,
  signAccessToken,
  toPublicUser,
  validateEmail,
  validateName,
  validatePassword,
  verifyPassword,
  type AuthenticatedRequest,
} from './auth.ts';
import {
  ALLOWED_DELIVERY_SLOTS,
  ALLOWED_PAYMENT_METHODS,
  FREE_DELIVERY_THRESHOLD_USD,
  MENU_ITEMS,
  STANDARD_DELIVERY_FEE_USD,
  TIFFIN_PLANS,
  calculateOrderSummary,
  filterMenuItems,
} from './data.ts';
import { dataStore } from './store.ts';
import type {
  DeliverySlot,
  MenuCategory,
  OrderItemInput,
  OrderRecord,
  PaymentMethod,
  SpiceLevel,
  ThemeMode,
  UserPreferences,
  UserRecord,
} from './types.ts';

const VALID_CATEGORIES = new Set<MenuCategory>(['all', 'north', 'coastal', 'thali', 'vegan']);
const VALID_THEMES = new Set<ThemeMode>(['light', 'dark']);
const VALID_SPICE_LEVELS = new Set<SpiceLevel>(['Mild', 'Medium', 'Rich Spice']);

export function createApiRouter(): express.Router {
  const router = express.Router();

  /**
   * GET /api/health
   * Health probe returning service uptime and storage status.
   */
  router.get('/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'gharana-tiffin-api',
      diskPersistence: dataStore.isDiskPersisted(),
      timestamp: new Date().toISOString(),
    });
  });

  /**
   * GET /api/docs
   * Machine- and human-readable documentation for all API endpoints.
   */
  router.get('/docs', (_req: Request, res: Response) => {
    res.json({
      service: 'Gharana Tiffin REST API',
      version: '1.0.0',
      authentication: 'Bearer Token (HMAC-SHA256) passed in Authorization: Bearer <token>',
      endpoints: [
        {
          method: 'GET',
          path: '/api/health',
          authRequired: false,
          description: 'Service health check and persistence readiness.',
        },
        {
          method: 'GET',
          path: '/api/menu',
          authRequired: false,
          queryParams: {
            category: 'all | north | coastal | thali | vegan',
            search: 'Optional case-insensitive ingredient or dish query',
          },
          description: 'Retrieves daily tiffin dishes filtered by dietary category and search term.',
        },
        {
          method: 'GET',
          path: '/api/plans',
          authRequired: false,
          description: 'Lists weekly and family tiffin subscription plans.',
        },
        {
          method: 'POST',
          path: '/api/auth/register',
          authRequired: false,
          body: { name: 'string', email: 'string', password: 'string (8+ chars, letter + number)' },
          description: 'Creates a new subscriber account using scrypt password hashing and returns a Bearer token.',
        },
        {
          method: 'POST',
          path: '/api/auth/login',
          authRequired: false,
          body: { email: 'string', password: 'string' },
          description: 'Authenticates an existing user with constant-time password verification and returns a Bearer token.',
        },
        {
          method: 'POST',
          path: '/api/auth/logout',
          authRequired: true,
          description: 'Revokes the current Bearer token.',
        },
        {
          method: 'GET',
          path: '/api/auth/me',
          authRequired: true,
          description: 'Returns the authenticated subscriber profile and saved preferences.',
        },
        {
          method: 'GET',
          path: '/api/preferences',
          authRequired: true,
          description: 'Reads persisted theme, reduced-motion, and dietary preferences.',
        },
        {
          method: 'PUT',
          path: '/api/preferences',
          authRequired: true,
          body: {
            theme: 'light | dark',
            reducedMotion: 'boolean',
            spicePreference: 'Mild | Medium | Rich Spice',
            dietaryNotes: 'string (max 240 chars)',
          },
          description: 'Validates and persists accessibility, theme, and dietary preferences.',
        },
        {
          method: 'GET',
          path: '/api/orders',
          authRequired: true,
          description: 'Lists past tiffin orders owned by the signed-in subscriber.',
        },
        {
          method: 'POST',
          path: '/api/orders',
          authRequired: false,
          body: {
            customerName: 'string',
            customerPhone: 'string',
            deliveryAddress: 'string',
            postalCode: 'string',
            deliverySlot: '12:00 PM - 12:45 PM | 1:00 PM - 1:45 PM | 7:30 PM - 8:15 PM',
            paymentMethod: 'Cash on Delivery | UPI on Delivery',
            items: '[{ itemId: string, quantity: number }]',
          },
          description:
            'Validates delivery details and calculates authoritative pricing server-side before creating a confirmed tiffin order.',
        },
      ],
    });
  });

  /**
   * GET /api/menu
   * Returns tiffin menu items filtered by category and search query.
   */
  router.get('/menu', (req: Request, res: Response) => {
    const rawCategory = typeof req.query.category === 'string' ? req.query.category : 'all';
    if (!VALID_CATEGORIES.has(rawCategory as MenuCategory)) {
      res.status(400).json({
        error: {
          code: 'INVALID_CATEGORY',
          message: 'Category must be one of: all, north, coastal, thali, vegan.',
        },
      });
      return;
    }
    const search = typeof req.query.search === 'string' ? req.query.search.slice(0, 80) : '';
    const items = filterMenuItems(MENU_ITEMS, {
      category: rawCategory as MenuCategory,
      search,
    });
    res.json({
      items,
      totalCount: items.length,
      freeDeliveryThresholdUsd: FREE_DELIVERY_THRESHOLD_USD,
      standardDeliveryFeeUsd: STANDARD_DELIVERY_FEE_USD,
    });
  });

  /**
   * GET /api/plans
   * Returns curated weekly subscription plans.
   */
  router.get('/plans', (_req: Request, res: Response) => {
    res.json({
      plans: TIFFIN_PLANS,
    });
  });

  /**
   * POST /api/auth/register
   * Registers a subscriber with scrypt password hashing.
   */
  router.post('/auth/register', (req: Request, res: Response) => {
    const clientIp = req.ip || 'unknown';
    if (!checkAuthRateLimit(`register:${clientIp}`, 10, 60_000)) {
      res.status(429).json({
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many registration attempts. Please wait a minute and try again.',
        },
      });
      return;
    }

    const nameCheck = validateName(req.body?.name);
    const emailCheck = validateEmail(req.body?.email);
    const passwordCheck = validatePassword(req.body?.password);

    const details: Record<string, string> = {};
    if (!nameCheck.valid && nameCheck.error) details.name = nameCheck.error;
    if (!emailCheck.valid && emailCheck.error) details.email = emailCheck.error;
    if (!passwordCheck.valid && passwordCheck.error) details.password = passwordCheck.error;

    if (Object.keys(details).length > 0) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Please correct the highlighted fields.',
          details,
        },
      });
      return;
    }

    if (dataStore.findUserByEmail(emailCheck.normalized)) {
      res.status(409).json({
        error: {
          code: 'EMAIL_EXISTS',
          message: 'An account with this email is already registered.',
        },
      });
      return;
    }

    const now = new Date().toISOString();
    const initialTheme: ThemeMode = req.body?.theme === 'dark' ? 'dark' : 'light';
    const user: UserRecord = {
      id: `usr_${crypto.randomUUID()}`,
      name: nameCheck.normalized,
      email: emailCheck.normalized,
      passwordHash: hashPassword(req.body.password),
      preferences: {
        theme: initialTheme,
        reducedMotion: Boolean(req.body?.reducedMotion),
        spicePreference: 'Medium',
        dietaryNotes: '',
        updatedAt: now,
      },
      createdAt: now,
    };

    dataStore.createUser(user);
    const { token, expiresIn } = signAccessToken(user);

    res.status(201).json({
      user: toPublicUser(user),
      accessToken: token,
      expiresIn,
    });
  });

  /**
   * POST /api/auth/login
   * Authenticates a subscriber with constant-time password verification.
   */
  router.post('/auth/login', (req: Request, res: Response) => {
    const emailCheck = validateEmail(req.body?.email);
    const clientIp = req.ip || 'unknown';
    if (!checkAuthRateLimit(`login:${clientIp}:${emailCheck.normalized}`, 12, 60_000)) {
      res.status(429).json({
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many sign-in attempts. Please wait a minute before trying again.',
        },
      });
      return;
    }

    if (!emailCheck.valid || typeof req.body?.password !== 'string' || req.body.password.length === 0) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Valid email and password are required.',
        },
      });
      return;
    }

    const user = dataStore.findUserByEmail(emailCheck.normalized);
    if (!user || !verifyPassword(req.body.password, user.passwordHash)) {
      res.status(401).json({
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Incorrect email or password.',
        },
      });
      return;
    }

    const { token, expiresIn } = signAccessToken(user);
    res.json({
      user: toPublicUser(user),
      accessToken: token,
      expiresIn,
    });
  });

  /**
   * POST /api/auth/logout
   * Revokes the current Bearer token.
   */
  router.post('/auth/logout', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    if (req.auth?.jti) {
      revokeAccessToken(req.auth.jti);
    }
    res.json({ success: true });
  });

  /**
   * GET /api/auth/me
   * Returns the authenticated user profile.
   */
  router.get('/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.auth ? dataStore.findUserById(req.auth.sub) : undefined;
    if (!user) {
      res.status(404).json({
        error: {
          code: 'USER_NOT_FOUND',
          message: 'Account record could not be found.',
        },
      });
      return;
    }
    res.json({ user: toPublicUser(user) });
  });

  /**
   * GET /api/preferences
   * Returns saved theme, accessibility, and dietary preferences for the signed-in user.
   */
  router.get('/preferences', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.auth ? dataStore.findUserById(req.auth.sub) : undefined;
    if (!user) {
      res.status(404).json({
        error: { code: 'USER_NOT_FOUND', message: 'Account not found.' },
      });
      return;
    }
    res.json({ preferences: user.preferences });
  });

  /**
   * PUT /api/preferences
   * Validates and updates theme, motion, and dietary preferences.
   */
  router.put('/preferences', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const user = req.auth ? dataStore.findUserById(req.auth.sub) : undefined;
    if (!user) {
      res.status(404).json({
        error: { code: 'USER_NOT_FOUND', message: 'Account not found.' },
      });
      return;
    }

    const nextTheme = req.body?.theme ?? user.preferences.theme;
    if (!VALID_THEMES.has(nextTheme)) {
      res.status(400).json({
        error: { code: 'INVALID_THEME', message: 'Theme must be light or dark.' },
      });
      return;
    }

    const nextSpice = req.body?.spicePreference ?? user.preferences.spicePreference;
    if (!VALID_SPICE_LEVELS.has(nextSpice)) {
      res.status(400).json({
        error: { code: 'INVALID_SPICE', message: 'Spice preference must be Mild, Medium, or Rich Spice.' },
      });
      return;
    }

    const rawNotes = typeof req.body?.dietaryNotes === 'string' ? req.body.dietaryNotes.trim() : user.preferences.dietaryNotes;
    if (rawNotes.length > 240) {
      res.status(400).json({
        error: { code: 'INVALID_NOTES', message: 'Dietary notes must be 240 characters or fewer.' },
      });
      return;
    }

    const updatedPreferences: UserPreferences = {
      theme: nextTheme,
      reducedMotion:
        typeof req.body?.reducedMotion === 'boolean'
          ? req.body.reducedMotion
          : user.preferences.reducedMotion,
      spicePreference: nextSpice,
      dietaryNotes: rawNotes,
      updatedAt: new Date().toISOString(),
    };

    const updated = dataStore.updateUserPreferences(user.id, updatedPreferences);
    res.json({ preferences: updated?.preferences ?? updatedPreferences });
  });

  /**
   * GET /api/orders
   * Returns order history scoped strictly to the authenticated user.
   */
  router.get('/orders', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const orders = dataStore.listOrdersForUser(req.auth!.sub);
    res.json({ orders });
  });

  /**
   * POST /api/orders
   * Validates delivery inputs and calculates authoritative pricing server-side.
   */
  router.post('/orders', optionalAuth, (req: AuthenticatedRequest, res: Response) => {
    const customerName = typeof req.body?.customerName === 'string' ? req.body.customerName.trim() : '';
    const customerPhone = typeof req.body?.customerPhone === 'string' ? req.body.customerPhone.trim() : '';
    const deliveryAddress = typeof req.body?.deliveryAddress === 'string' ? req.body.deliveryAddress.trim() : '';
    const postalCode = typeof req.body?.postalCode === 'string' ? req.body.postalCode.trim() : '';
    const deliverySlot = req.body?.deliverySlot as DeliverySlot;
    const paymentMethod = req.body?.paymentMethod as PaymentMethod;
    const items = req.body?.items as OrderItemInput[];

    const details: Record<string, string> = {};
    if (customerName.length < 2 || customerName.length > 80) {
      details.customerName = 'Recipient name must be between 2 and 80 characters.';
    }
    if (!/^[+\d\s()-]{7,20}$/.test(customerPhone)) {
      details.customerPhone = 'Please enter a valid contact phone number.';
    }
    if (deliveryAddress.length < 8 || deliveryAddress.length > 200) {
      details.deliveryAddress = 'Please enter a complete street and apartment address.';
    }
    if (!/^[a-zA-Z0-9\s-]{4,12}$/.test(postalCode)) {
      details.postalCode = 'Please enter a valid postal or PIN code.';
    }
    if (!ALLOWED_DELIVERY_SLOTS.includes(deliverySlot)) {
      details.deliverySlot = 'Please choose a valid delivery window.';
    }
    if (!ALLOWED_PAYMENT_METHODS.includes(paymentMethod)) {
      details.paymentMethod = 'Please choose Cash on Delivery or UPI on Delivery.';
    }

    if (Object.keys(details).length > 0) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Please review your delivery details.',
          details,
        },
      });
      return;
    }

    try {
      const summary = calculateOrderSummary(items);
      const orderNumber = `GT-${Math.floor(1000 + Math.random() * 9000)}`;
      const order: OrderRecord = {
        id: `ord_${crypto.randomUUID()}`,
        orderNumber,
        userId: req.auth?.sub ?? null,
        customerName,
        customerPhone,
        deliveryAddress,
        postalCode,
        deliverySlot,
        paymentMethod,
        items: summary.lineItems,
        subtotalUsd: summary.subtotalUsd,
        deliveryFeeUsd: summary.deliveryFeeUsd,
        totalUsd: summary.totalUsd,
        status: 'Confirmed — Preparing in Kitchen',
        createdAt: new Date().toISOString(),
      };

      dataStore.createOrder(order);
      res.status(201).json({ order });
    } catch (error) {
      res.status(400).json({
        error: {
          code: 'ORDER_INVALID',
          message: error instanceof Error ? error.message : 'Unable to process tiffin order.',
        },
      });
    }
  });

  return router;
}
