import { BRAND_INFO, PRODUCTS } from '../data/catalog';
import type { CartItem } from '../types';

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  trio500Sets: number;
  trio800Sets: number;
  bundleDiscount: number;
  promoCode: string;
  promoPercent: number;
  promoDiscount: number;
  afterPromoSubtotal: number;
  deliveryFee: number;
  freeShippingRemaining: number;
  total: number;
}

export interface PromoValidationResult {
  valid: boolean;
  code: string;
  percent: number;
  error?: string;
}

interface PromoRule {
  code: string;
  displayName: string;
  percent: number;
  year: number;
  month: number; // 1-12
  startDay: number;
  endDay: number;
  dateError: string;
  expiredError?: string;
}

const VALID_PROMO_RULES: readonly PromoRule[] = [
  {
    code: 'QUAID25',
    displayName: 'QUAID25',
    percent: 25,
    year: 2026,
    month: 12,
    startDay: 25,
    endDay: 25,
    dateError: 'This promo code is only valid on December 25th.',
  },
  {
    code: 'INAYAH20',
    displayName: 'INAYAH20',
    percent: 20,
    year: 2026,
    month: 12,
    startDay: 20,
    endDay: 31,
    dateError: 'This promo code is valid from December 20 to December 31, 2026.',
    expiredError: 'Sorry, this promo code expired on December 31, 2026.',
  },
  {
    code: 'INAYAH27',
    displayName: 'INAYAH27',
    percent: 10,
    year: 2027,
    month: 1,
    startDay: 1,
    endDay: 1,
    dateError: 'This promo code is only valid on January 1, 2027.',
    expiredError: 'Sorry, this promo code expired on January 1, 2027.',
  },
];

export function sanitizePromoCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32);
}

/** Returns current calendar date parts (year, month 1-12, day 1-31) in Pakistan time (Asia/Karachi). */
export function getStoreDateParts(now = new Date()): {
  year: number;
  month: number;
  day: number;
} {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = formatter.formatToParts(now);
  const year = Number(parts.find((p) => p.type === 'year')?.value ?? now.getFullYear());
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? now.getMonth() + 1);
  const day = Number(parts.find((p) => p.type === 'day')?.value ?? now.getDate());
  return { year, month, day };
}

/** Returns true strictly on 1 January 2027 in Pakistan Standard Time (Asia/Karachi). */
export function isNewYearSaleDatePKT(now = new Date()): boolean {
  const today = getStoreDateParts(now);
  return today.year === 2027 && today.month === 1 && today.day === 1;
}

/**
 * Strictly validates promo codes against the official Joaillerie codes:
 * - QUAID25: 25% off, only on December 25, 2026
 * - INAYAH20: 20% off, December 20 to December 31, 2026
 * - INAYAH27: 10% off, only on January 1, 2027 (PKT)
 */
export function validatePromoCode(
  rawCode: string,
  now = new Date()
): PromoValidationResult {
  const cleaned = sanitizePromoCode(rawCode);
  if (!cleaned) {
    return {
      valid: false,
      code: '',
      percent: 0,
      error: 'Please enter a promo code.',
    };
  }

  const rule = VALID_PROMO_RULES.find((r) => r.code === cleaned);
  if (!rule) {
    return {
      valid: false,
      code: cleaned,
      percent: 0,
      error: 'Invalid promo code. Please check the code and try again.',
    };
  }

  const today = getStoreDateParts(now);
  const todayNum = today.year * 10000 + today.month * 100 + today.day;
  const startNum = rule.year * 10000 + rule.month * 100 + rule.startDay;
  const endNum = rule.year * 10000 + rule.month * 100 + rule.endDay;

  if (todayNum < startNum || todayNum > endNum) {
    const error =
      todayNum > endNum && rule.expiredError ? rule.expiredError : rule.dateError;
    return {
      valid: false,
      code: rule.displayName,
      percent: 0,
      error,
    };
  }

  return {
    valid: true,
    code: rule.displayName,
    percent: rule.percent,
  };
}

export function calculateCartTotals(
  cart: CartItem[],
  rawPromoCode = ''
): CartTotals {
  let itemCount = 0;
  let subtotal = 0;
  let eligible200Qty = 0;
  let eligible300Qty = 0;

  for (const item of cart) {
    const product = PRODUCTS.find((p) => p.id === item.productId);
    if (!product) continue;
    itemCount += item.quantity;
    subtotal += product.price * item.quantity;
    if (product.bundleGroup === 'trio-500') {
      eligible200Qty += item.quantity;
    } else if (product.bundleGroup === 'trio-800') {
      eligible300Qty += item.quantity;
    }
  }

  const trio500Sets = Math.floor(eligible200Qty / 3);
  const trio800Sets = Math.floor(eligible300Qty / 3);
  const bundleDiscount = (trio500Sets + trio800Sets) * 100;
  const discountedSubtotal = Math.max(0, subtotal - bundleDiscount);

  const promoResult = rawPromoCode ? validatePromoCode(rawPromoCode) : null;
  const promoPercent = promoResult?.valid ? promoResult.percent : 0;
  const promoCode = promoResult?.valid ? promoResult.code : '';

  // Whole-number price after promo discount
  const afterPromoSubtotal =
    promoPercent > 0
      ? Math.round(discountedSubtotal * (1 - promoPercent / 100))
      : discountedSubtotal;
  const promoDiscount = Math.max(0, discountedSubtotal - afterPromoSubtotal);

  const deliveryFee =
    itemCount === 0 || afterPromoSubtotal >= BRAND_INFO.freeShippingThreshold
      ? 0
      : BRAND_INFO.standardDeliveryFee;
  const freeShippingRemaining = Math.max(
    0,
    BRAND_INFO.freeShippingThreshold - afterPromoSubtotal
  );

  return {
    itemCount,
    subtotal,
    trio500Sets,
    trio800Sets,
    bundleDiscount,
    promoCode,
    promoPercent,
    promoDiscount,
    afterPromoSubtotal,
    deliveryFee,
    freeShippingRemaining,
    total: Math.round(afterPromoSubtotal + deliveryFee),
  };
}

export function formatPKR(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function buildWhatsAppOrderUrl(order: {
  orderNumber?: string;
  customerName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  paymentMethod: 'cod' | 'transfer';
  items: Array<{ name: string; price: number; quantity: number; wire: string }>;
  subtotal: number;
  bundleDiscount: number;
  deliveryFee: number;
  total: number;
  promoCode?: string;
  promoPercent?: number;
  promoDiscount?: number;
  note?: string;
}): string {
  const lines = [
    `Assalam o Alaikum Joaillerie by Inayah Yousuf!`,
    `New Order Request`,
    ``,
    `Items:`,
    ...order.items.map(
      (i) =>
        `- ${i.quantity}x ${i.name} (${i.wire === 'copper' ? 'Copper wire inquiry' : 'Brass wire'}) — ${formatPKR(i.price * i.quantity)}`
    ),
    ``,
    `Subtotal: ${formatPKR(order.subtotal)}`,
    ...(order.bundleDiscount > 0
      ? [`Bundle Discount: -${formatPKR(order.bundleDiscount)}`]
      : []),
    ...(order.promoCode && order.promoDiscount && order.promoDiscount > 0
      ? [
          `Promo Discount (${order.promoCode} · ${order.promoPercent ?? 0}% off): -${formatPKR(order.promoDiscount)}`,
        ]
      : order.promoCode
        ? [`Promo Code: ${order.promoCode}`]
        : []),
    `Delivery: ${order.deliveryFee === 0 ? 'FREE' : formatPKR(order.deliveryFee)}`,
    `Total: ${formatPKR(order.total)}`,
    ``,
    `Name: ${order.customerName}`,
    `Phone: ${order.phone}`,
    `Email: ${order.email}`,
    `City: ${order.city}`,
    `Address: ${order.address}`,
    `Payment: ${order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Transfer'}`,
  ];
  if (order.note?.trim()) {
    lines.push(`Note: ${order.note.trim()}`);
  }
  return `https://wa.me/${BRAND_INFO.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}
