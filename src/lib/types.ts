/** Shared (client-safe) domain types + helpers. */

export type MenuCategory = "espresso" | "cold" | "pastry";

export const MENU_CATEGORIES: { key: "all" | MenuCategory; label: string }[] = [
  { key: "all", label: "All" },
  { key: "espresso", label: "Espresso Bar" },
  { key: "cold", label: "Cold Brews" },
  { key: "pastry", label: "Artisanal Pastries" },
];

export const GRIND_PROFILES = [
  { key: "whole-bean", label: "Whole Bean", hint: "Sealed at origin freshness" },
  { key: "espresso", label: "Espresso", hint: "Fine · 9 bar baskets" },
  { key: "v60", label: "V60 Pour Over", hint: "Medium-fine · filter" },
  { key: "french-press", label: "French Press", hint: "Coarse · immersion" },
] as const;

export type GrindProfile = (typeof GRIND_PROFILES)[number]["key"];

export type ProductType = "menu" | "bean";

export interface MenuItemDTO {
  id: number;
  slug: string;
  name: string;
  category: MenuCategory;
  description: string;
  priceCents: number;
  tastingNotes: string[];
  accent: string;
  badge: string | null;
  isSignature: boolean;
  sortOrder: number;
  /** Local, self-hosted photograph (self-hosted: no third-party runtime requests). */
  imageUrl?: string;
}

export interface BeanDTO {
  id: number;
  slug: string;
  name: string;
  origin: string;
  region: string | null;
  producer: string | null;
  elevation: string;
  process: string;
  varietal: string | null;
  roastLevel: string;
  roastScore: number;
  priceCents: number;
  bagWeightGrams: number;
  tastingNotes: string[];
  description: string;
  accent: string;
  isLimited: boolean;
  sortOrder: number;
}

export interface LocationDTO {
  id: number;
  slug: string;
  name: string;
  district: string;
  city: string;
  addressLine1: string;
  addressLine2: string | null;
  postcode: string | null;
  phone: string;
  hours: { days: string; time: string }[];
  seatingZones: string[];
  blurb: string;
  accent: string;
}

export interface CartLine {
  /** stable composite key: `${productType}:${slug}:${variant ?? ""}` */
  key: string;
  productType: ProductType;
  slug: string;
  name: string;
  variant: string | null;
  variantLabel: string | null;
  unitPriceCents: number;
  quantity: number;
  accent: string;
  meta?: string | null;
}

export interface OrderItemDTO {
  productType: ProductType;
  productSlug: string;
  name: string;
  variant: string | null;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
}

export interface OrderDTO {
  confirmationCode: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  fulfilment: "pickup" | "delivery";
  locationSlug: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  postcode: string | null;
  notes: string | null;
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  status: string;
  createdAt: string;
  items: OrderItemDTO[];
}

export interface ReservationDTO {
  /** Opaque token that lets a guest cancel their own booking — no PII lookup needed. */
  cancelToken?: string;
  confirmationCode: string;
  locationSlug: string;
  guestName: string;
  guestPhone: string;
  reservationDate: string;
  reservationTime: string;
  guests: number;
  seatingZone: string;
  notes: string | null;
  status: string;
  createdAt: string;
}

/* -------------------------------------------------------------------------- */
/*  money + misc helpers                                                       */
/* -------------------------------------------------------------------------- */
export function formatMoney(cents: number, currency = "£"): string {
  const value = cents / 100;
  return `${currency}${value.toFixed(2)}`;
}

export const FREE_SHIPPING_THRESHOLD_CENTS = 4500;
export const SHIPPING_FLAT_CENTS = 495;
export const TAX_RATE = 0.08;

export function cartTotals(lines: CartLine[], fulfilment: "pickup" | "delivery") {
  const subtotalCents = lines.reduce(
    (sum, l) => sum + l.unitPriceCents * l.quantity,
    0,
  );
  const shippingCents =
    fulfilment === "pickup" || subtotalCents === 0 ||
    subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS
      ? 0
      : SHIPPING_FLAT_CENTS;
  const taxCents = Math.round((subtotalCents + shippingCents) * TAX_RATE);
  return {
    subtotalCents,
    shippingCents,
    taxCents,
    totalCents: subtotalCents + shippingCents + taxCents,
    itemsCount: lines.reduce((n, l) => n + l.quantity, 0),
  };
}

export function cartLineKey(
  productType: ProductType,
  slug: string,
  variant: string | null,
) {
  return `${productType}:${slug}:${variant ?? ""}`;
}
