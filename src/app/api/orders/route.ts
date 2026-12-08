import { desc, eq } from "drizzle-orm";

import { getDb, schema } from "@/db/client";
import { handleError, fail, ok, readJson } from "@/lib/server/http";
import { createOrderSchema } from "@/lib/validation";
import { orderCode } from "@/lib/server/codes";
import { rateLimit, tooManyRequests } from "@/lib/server/rate-limit";
import { cartTotals, cartLineKey, GRIND_PROFILES } from "@/lib/types";
import type { CartLine, OrderDTO, ProductType } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * POST /api/orders
 * Creates a real order in Neon. Prices are ALWAYS re-resolved server-side from
 * `menu_items` / `roastery_beans` — the browser payload only supplies slugs and
 * quantities, so a tampered client cannot set its own price.
 */
export async function POST(request: Request) {
  try {
    const limit = rateLimit(request, { key: "orders:create", limit: 12, windowMs: 60_000 });
    if (!limit.allowed) return tooManyRequests(limit.retryAfter);

    const body = await readJson(request);
    const input = createOrderSchema.parse(body);

    const db = getDb();
    const [menuRows, beanRows, locationRows] = await Promise.all([
      db.select().from(schema.menuItems).where(eq(schema.menuItems.isAvailable, true)),
      db.select().from(schema.roasteryBeans).where(eq(schema.roasteryBeans.isAvailable, true)),
      db.select().from(schema.locations),
    ]);

    const menuBySlug = new Map(menuRows.map((r) => [r.slug, r]));
    const beanBySlug = new Map(beanRows.map((r) => [r.slug, r]));
    const locationSlugs = new Set(locationRows.map((r) => r.slug));

    if (input.fulfilment === "pickup" && !locationSlugs.has(input.locationSlug ?? "")) {
      return fail("That pickup house is not recognised.", 422, {
        locationSlug: "Choose a valid pickup house",
      });
    }

    const priced: (CartLine & { meta?: string | null })[] = [];

    for (const raw of input.items) {
      if (raw.productType === "menu") {
        const row = menuBySlug.get(raw.slug);
        if (!row) return fail(`"${raw.slug}" is no longer on the menu.`, 409);
        priced.push({
          key: cartLineKey("menu", row.slug, null),
          productType: "menu" as ProductType,
          slug: row.slug,
          name: row.name,
          variant: null,
          variantLabel: null,
          unitPriceCents: row.priceCents,
          quantity: raw.quantity,
          accent: row.accent,
          meta: null,
        });
      } else {
        const row = beanBySlug.get(raw.slug);
        if (!row) return fail(`"${raw.slug}" is no longer in the roastery.`, 409);
        const grind =
          GRIND_PROFILES.find((g) => g.key === raw.variant)?.label ?? "Whole Bean";
        priced.push({
          key: cartLineKey("bean", row.slug, raw.variant ?? "whole-bean"),
          productType: "bean" as ProductType,
          slug: row.slug,
          name: row.name,
          variant: raw.variant ?? "whole-bean",
          variantLabel: grind,
          unitPriceCents: row.priceCents,
          quantity: raw.quantity,
          accent: row.accent,
          meta: `${row.bagWeightGrams}g · ${row.origin}`,
        });
      }
    }

    const totals = cartTotals(priced, input.fulfilment);

    // Retry once in the astronomically unlikely event of a code collision.
    let inserted: typeof schema.orders.$inferSelect | undefined;
    for (let attempt = 0; attempt < 3 && !inserted; attempt += 1) {
      try {
        const rows = await db
          .insert(schema.orders)
          .values({
            confirmationCode: orderCode(),
            customerName: input.customerName,
            customerEmail: input.customerEmail,
            customerPhone: input.customerPhone,
            fulfilment: input.fulfilment,
            locationSlug: input.locationSlug ?? null,
            addressLine1: input.addressLine1 ?? null,
            addressLine2: input.addressLine2 ?? null,
            city: input.city ?? null,
            postcode: input.postcode ?? null,
            notes: input.notes ?? null,
            subtotalCents: totals.subtotalCents,
            shippingCents: totals.shippingCents,
            taxCents: totals.taxCents,
            totalCents: totals.totalCents,
            status: "confirmed",
          })
          .returning();
        inserted = rows[0];
      } catch (err) {
        const msg = err instanceof Error ? err.message : "";
        if (!/duplicate key/i.test(msg) || attempt === 2) throw err;
      }
    }

    if (!inserted) return fail("Could not create the order. Please retry.", 500);

    const itemRows = await db
      .insert(schema.orderItems)
      .values(
        priced.map((line) => ({
          orderId: inserted!.id,
          productType: line.productType,
          productSlug: line.slug,
          name: line.name,
          variant: line.variantLabel,
          unitPriceCents: line.unitPriceCents,
          quantity: line.quantity,
          lineTotalCents: line.unitPriceCents * line.quantity,
        })),
      )
      .returning();

    const dto: OrderDTO = {
      confirmationCode: inserted.confirmationCode,
      customerName: inserted.customerName,
      customerEmail: inserted.customerEmail,
      customerPhone: inserted.customerPhone,
      fulfilment: inserted.fulfilment as "pickup" | "delivery",
      locationSlug: inserted.locationSlug,
      addressLine1: inserted.addressLine1,
      addressLine2: inserted.addressLine2,
      city: inserted.city,
      postcode: inserted.postcode,
      notes: inserted.notes,
      subtotalCents: inserted.subtotalCents,
      shippingCents: inserted.shippingCents,
      taxCents: inserted.taxCents,
      totalCents: inserted.totalCents,
      status: inserted.status,
      createdAt: inserted.createdAt.toISOString(),
      items: itemRows.map((r) => ({
        productType: r.productType as ProductType,
        productSlug: r.productSlug,
        name: r.name,
        variant: r.variant,
        unitPriceCents: r.unitPriceCents,
        quantity: r.quantity,
        lineTotalCents: r.lineTotalCents,
      })),
    };

    return ok(dto, 201);
  } catch (err) {
    return handleError(err);
  }
}

/** GET /api/orders?email=… — recent orders for an email (order history). */
export async function GET(request: Request) {
  try {
    const email = new URL(request.url).searchParams.get("email")?.trim().toLowerCase();
    if (!email) {
      return fail("Provide ?email= to look up orders, or use /api/orders/[code].", 400);
    }
    const db = getDb();
    const rows = await db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.customerEmail, email))
      .orderBy(desc(schema.orders.createdAt))
      .limit(10);

    return ok(
      rows.map((r) => ({
        confirmationCode: r.confirmationCode,
        totalCents: r.totalCents,
        status: r.status,
        fulfilment: r.fulfilment,
        createdAt: r.createdAt.toISOString(),
      })),
    );
  } catch (err) {
    return handleError(err);
  }
}
