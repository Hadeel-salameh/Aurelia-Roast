import { asc, eq } from "drizzle-orm";

import { getDb, schema } from "@/db/client";
import { fail, handleError, ok } from "@/lib/server/http";
import { publicOrder } from "@/lib/server/dto";
import { rateLimit, tooManyRequests } from "@/lib/server/rate-limit";
import type { OrderDTO, ProductType } from "@/lib/types";

export const dynamic = "force-dynamic";

/** GET /api/orders/AR-XXXX-XXXX — public order lookup by confirmation code. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  try {
    const limit = rateLimit(request, { key: "orders:lookup", limit: 30, windowMs: 60_000 });
    if (!limit.allowed) return tooManyRequests(limit.retryAfter);

    const { code } = await params;
    const normalised = decodeURIComponent(code).trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,24}$/.test(normalised)) {
      return fail("That confirmation code doesn't look right.", 422);
    }

    const db = getDb();
    const [order] = await db
      .select()
      .from(schema.orders)
      .where(eq(schema.orders.confirmationCode, normalised))
      .limit(1);

    if (!order) {
      return fail("No order found for that confirmation code.", 404);
    }

    const items = await db
      .select()
      .from(schema.orderItems)
      .where(eq(schema.orderItems.orderId, order.id))
      .orderBy(asc(schema.orderItems.id));

    const dto: OrderDTO = {
      confirmationCode: order.confirmationCode,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      customerPhone: order.customerPhone,
      fulfilment: order.fulfilment as "pickup" | "delivery",
      locationSlug: order.locationSlug,
      addressLine1: order.addressLine1,
      addressLine2: order.addressLine2,
      city: order.city,
      postcode: order.postcode,
      notes: order.notes,
      subtotalCents: order.subtotalCents,
      shippingCents: order.shippingCents,
      taxCents: order.taxCents,
      totalCents: order.totalCents,
      status: order.status,
      createdAt: order.createdAt.toISOString(),
      items: items.map((r) => ({
        productType: r.productType as ProductType,
        productSlug: r.productSlug,
        name: r.name,
        variant: r.variant,
        unitPriceCents: r.unitPriceCents,
        quantity: r.quantity,
        lineTotalCents: r.lineTotalCents,
      })),
    };

    // The confirmation code proves the order exists — not who placed it.
    return ok(publicOrder(dto));
  } catch (err) {
    return handleError(err);
  }
}
