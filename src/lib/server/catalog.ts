import { cache } from "react";
import { asc, eq } from "drizzle-orm";

import { getDb, schema } from "@/db/client";
import type { BeanDTO, LocationDTO, MenuItemDTO, ProductType } from "@/lib/types";

/**
 * Menu photography is shipped as static assets under `public/img/menu/<slug>.jpg`.
 * We derive the URL from the slug so there is no user-controlled input and no
 * database migration is required; unknown slugs fall back to a shared image.
 */
const MENU_IMAGE_DIR = "/img/menu";
const MENU_IMAGE_FALLBACK = `${MENU_IMAGE_DIR}/aurelia-signature-espresso.jpg`;

function menuImageFor(slug: string): string {
  return /^[a-z0-9-]{1,120}$/.test(slug) ? `${MENU_IMAGE_DIR}/${slug}.jpg` : MENU_IMAGE_FALLBACK;
}

function toMenuDTO(row: typeof schema.menuItems.$inferSelect): MenuItemDTO {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category as MenuItemDTO["category"],
    description: row.description,
    priceCents: row.priceCents,
    tastingNotes: row.tastingNotes,
    accent: row.accent,
    badge: row.badge,
    isSignature: row.isSignature,
    sortOrder: row.sortOrder,
    imageUrl: menuImageFor(row.slug),
  };
}

function toBeanDTO(row: typeof schema.roasteryBeans.$inferSelect): BeanDTO {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    origin: row.origin,
    region: row.region,
    producer: row.producer,
    elevation: row.elevation,
    process: row.process,
    varietal: row.varietal,
    roastLevel: row.roastLevel,
    roastScore: row.roastScore,
    priceCents: row.priceCents,
    bagWeightGrams: row.bagWeightGrams,
    tastingNotes: row.tastingNotes,
    description: row.description,
    accent: row.accent,
    isLimited: row.isLimited,
    sortOrder: row.sortOrder,
  };
}

function toLocationDTO(row: typeof schema.locations.$inferSelect): LocationDTO {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    district: row.district,
    city: row.city,
    addressLine1: row.addressLine1,
    addressLine2: row.addressLine2,
    postcode: row.postcode,
    phone: row.phone,
    hours: row.hours ?? [],
    seatingZones: row.seatingZones,
    blurb: row.blurb,
    accent: row.accent,
  };
}

/** React `cache` dedupes these across a single request (layout + page). */
export const getMenuItems = cache(async (): Promise<MenuItemDTO[]> => {
  const db = getDb();
  const rows = await db
    .select()
    .from(schema.menuItems)
    .where(eq(schema.menuItems.isAvailable, true))
    .orderBy(asc(schema.menuItems.sortOrder));
  return rows.map(toMenuDTO);
});

export const getBeans = cache(async (): Promise<BeanDTO[]> => {
  const db = getDb();
  const rows = await db
    .select()
    .from(schema.roasteryBeans)
    .where(eq(schema.roasteryBeans.isAvailable, true))
    .orderBy(asc(schema.roasteryBeans.sortOrder));
  return rows.map(toBeanDTO);
});

export const getLocations = cache(async (): Promise<LocationDTO[]> => {
  const db = getDb();
  const rows = await db
    .select()
    .from(schema.locations)
    .orderBy(asc(schema.locations.sortOrder));
  return rows.map(toLocationDTO);
});

/**
 * Server-side price resolution. NEVER trust prices sent from the browser —
 * the order route re-prices every line from the database.
 */
export async function resolveCatalog() {
  const [menu, beans, locations] = await Promise.all([
    getMenuItems(),
    getBeans(),
    getLocations(),
  ]);
  const menuBySlug = new Map(menu.map((m) => [m.slug, m]));
  const beanBySlug = new Map(beans.map((b) => [b.slug, b]));
  return { menu, beans, locations, menuBySlug, beanBySlug };
}

export function looksLikeProduct(productType: ProductType) {
  return productType === "menu" || productType === "bean";
}
