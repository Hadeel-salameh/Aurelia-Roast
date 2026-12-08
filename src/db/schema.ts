import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

/* -------------------------------------------------------------------------- */
/*  menu_items — espresso bar, cold brews & artisanal pastries                 */
/* -------------------------------------------------------------------------- */
export const menuItems = pgTable(
  "menu_items",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull().unique(),
    name: varchar("name", { length: 160 }).notNull(),
    category: varchar("category", { length: 40 }).notNull(), // espresso | cold | pastry
    description: text("description").notNull(),
    priceCents: integer("price_cents").notNull(),
    tastingNotes: text("tasting_notes").array().notNull().default([]),
    imageUrl: text("image_url"),
    accent: varchar("accent", { length: 24 }).notNull().default("#C68B59"),
    badge: varchar("badge", { length: 40 }),
    isSignature: boolean("is_signature").notNull().default(false),
    isAvailable: boolean("is_available").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("menu_items_category_idx").on(t.category)],
);

/* -------------------------------------------------------------------------- */
/*  roastery_beans — single origin whole bean / ground retail bags             */
/* -------------------------------------------------------------------------- */
export const roasteryBeans = pgTable(
  "roastery_beans",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull().unique(),
    name: varchar("name", { length: 160 }).notNull(),
    origin: varchar("origin", { length: 160 }).notNull(),
    region: varchar("region", { length: 160 }),
    producer: varchar("producer", { length: 160 }),
    elevation: varchar("elevation", { length: 60 }).notNull(),
    process: varchar("process", { length: 80 }).notNull(),
    varietal: varchar("varietal", { length: 120 }),
    roastLevel: varchar("roast_level", { length: 40 }).notNull(), // light | light-medium | medium | medium-dark
    roastScore: integer("roast_score").notNull().default(2), // 1..5 indicator
    priceCents: integer("price_cents").notNull(),
    bagWeightGrams: integer("bag_weight_grams").notNull().default(250),
    tastingNotes: text("tasting_notes").array().notNull().default([]),
    description: text("description").notNull(),
    imageUrl: text("image_url"),
    accent: varchar("accent", { length: 24 }).notNull().default("#C68B59"),
    isLimited: boolean("is_limited").notNull().default(false),
    isAvailable: boolean("is_available").notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("roastery_beans_origin_idx").on(t.origin)],
);

/* -------------------------------------------------------------------------- */
/*  locations — flagship houses                                                */
/* -------------------------------------------------------------------------- */
export const locations = pgTable(
  "locations",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull().unique(),
    name: varchar("name", { length: 160 }).notNull(),
    district: varchar("district", { length: 120 }).notNull(),
    city: varchar("city", { length: 120 }).notNull(),
    addressLine1: varchar("address_line1", { length: 200 }).notNull(),
    addressLine2: varchar("address_line2", { length: 200 }),
    postcode: varchar("postcode", { length: 40 }),
    phone: varchar("phone", { length: 60 }).notNull(),
    hours: jsonb("hours")
      .$type<{ days: string; time: string }[]>()
      .notNull()
      .default([]),
    seatingZones: text("seating_zones").array().notNull().default([]),
    blurb: text("blurb").notNull(),
    accent: varchar("accent", { length: 24 }).notNull().default("#C68B59"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [uniqueIndex("locations_slug_idx").on(t.slug)],
);

/* -------------------------------------------------------------------------- */
/*  orders / order_items                                                       */
/* -------------------------------------------------------------------------- */
export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    confirmationCode: varchar("confirmation_code", { length: 24 })
      .notNull()
      .unique(),
    customerName: varchar("customer_name", { length: 160 }).notNull(),
    customerEmail: varchar("customer_email", { length: 200 }).notNull(),
    customerPhone: varchar("customer_phone", { length: 60 }).notNull(),
    fulfilment: varchar("fulfilment", { length: 20 }).notNull(), // pickup | delivery
    locationSlug: varchar("location_slug", { length: 120 }),
    addressLine1: varchar("address_line1", { length: 200 }),
    addressLine2: varchar("address_line2", { length: 200 }),
    city: varchar("city", { length: 120 }),
    postcode: varchar("postcode", { length: 40 }),
    notes: text("notes"),
    subtotalCents: integer("subtotal_cents").notNull(),
    shippingCents: integer("shipping_cents").notNull().default(0),
    taxCents: integer("tax_cents").notNull().default(0),
    totalCents: integer("total_cents").notNull(),
    status: varchar("status", { length: 24 }).notNull().default("confirmed"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("orders_email_idx").on(t.customerEmail),
    index("orders_confirmation_idx").on(t.confirmationCode),
  ],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productType: varchar("product_type", { length: 20 }).notNull(), // menu | bean
    productSlug: varchar("product_slug", { length: 120 }).notNull(),
    name: varchar("name", { length: 200 }).notNull(),
    variant: varchar("variant", { length: 80 }),
    unitPriceCents: integer("unit_price_cents").notNull(),
    quantity: integer("quantity").notNull(),
    lineTotalCents: integer("line_total_cents").notNull(),
  },
  (t) => [index("order_items_order_idx").on(t.orderId)],
);

/* -------------------------------------------------------------------------- */
/*  reservations                                                               */
/* -------------------------------------------------------------------------- */
export const reservations = pgTable(
  "reservations",
  {
    id: serial("id").primaryKey(),
    confirmationCode: varchar("confirmation_code", { length: 24 })
      .notNull()
      .unique(),
    locationSlug: varchar("location_slug", { length: 120 }).notNull(),
    guestName: varchar("guest_name", { length: 160 }).notNull(),
    guestPhone: varchar("guest_phone", { length: 60 }).notNull(),
    guestEmail: varchar("guest_email", { length: 200 }),
    reservationDate: varchar("reservation_date", { length: 10 }).notNull(), // YYYY-MM-DD
    reservationTime: varchar("reservation_time", { length: 8 }).notNull(), // HH:MM
    guests: integer("guests").notNull(),
    seatingZone: varchar("seating_zone", { length: 80 }).notNull(),
    notes: text("notes"),
    status: varchar("status", { length: 24 }).notNull().default("confirmed"),
    /** SHA-256 of the guest's cancel token — the raw token is never stored. */
    cancelTokenHash: varchar("cancel_token_hash", { length: 64 }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("reservations_date_idx").on(t.reservationDate),
    uniqueIndex("reservations_slot_idx").on(
      t.locationSlug,
      t.reservationDate,
      t.reservationTime,
      t.seatingZone,
      t.guestPhone,
    ),
  ],
);

/* -------------------------------------------------------------------------- */
/*  newsletter_subscribers                                                     */
/* -------------------------------------------------------------------------- */
export const newsletterSubscribers = pgTable(
  "newsletter_subscribers",
  {
    id: serial("id").primaryKey(),
    email: varchar("email", { length: 200 }).notNull().unique(),
    source: varchar("source", { length: 60 }).notNull().default("footer"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [uniqueIndex("newsletter_email_idx").on(t.email)],
);

export type MenuItem = typeof menuItems.$inferSelect;
export type RoasteryBean = typeof roasteryBeans.$inferSelect;
export type LocationRow = typeof locations.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type Reservation = typeof reservations.$inferSelect;
export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
