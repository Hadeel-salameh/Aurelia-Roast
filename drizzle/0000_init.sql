CREATE TABLE "locations" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(120) NOT NULL,
	"name" varchar(160) NOT NULL,
	"district" varchar(120) NOT NULL,
	"city" varchar(120) NOT NULL,
	"address_line1" varchar(200) NOT NULL,
	"address_line2" varchar(200),
	"postcode" varchar(40),
	"phone" varchar(60) NOT NULL,
	"hours" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"seating_zones" text[] DEFAULT '{}' NOT NULL,
	"blurb" text NOT NULL,
	"accent" varchar(24) DEFAULT '#C68B59' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "locations_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "menu_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(120) NOT NULL,
	"name" varchar(160) NOT NULL,
	"category" varchar(40) NOT NULL,
	"description" text NOT NULL,
	"price_cents" integer NOT NULL,
	"tasting_notes" text[] DEFAULT '{}' NOT NULL,
	"image_url" text,
	"accent" varchar(24) DEFAULT '#C68B59' NOT NULL,
	"badge" varchar(40),
	"is_signature" boolean DEFAULT false NOT NULL,
	"is_available" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "menu_items_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "newsletter_subscribers" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(200) NOT NULL,
	"source" varchar(60) DEFAULT 'footer' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "newsletter_subscribers_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "order_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"order_id" integer NOT NULL,
	"product_type" varchar(20) NOT NULL,
	"product_slug" varchar(120) NOT NULL,
	"name" varchar(200) NOT NULL,
	"variant" varchar(80),
	"unit_price_cents" integer NOT NULL,
	"quantity" integer NOT NULL,
	"line_total_cents" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" serial PRIMARY KEY NOT NULL,
	"confirmation_code" varchar(24) NOT NULL,
	"customer_name" varchar(160) NOT NULL,
	"customer_email" varchar(200) NOT NULL,
	"customer_phone" varchar(60) NOT NULL,
	"fulfilment" varchar(20) NOT NULL,
	"location_slug" varchar(120),
	"address_line1" varchar(200),
	"address_line2" varchar(200),
	"city" varchar(120),
	"postcode" varchar(40),
	"notes" text,
	"subtotal_cents" integer NOT NULL,
	"shipping_cents" integer DEFAULT 0 NOT NULL,
	"tax_cents" integer DEFAULT 0 NOT NULL,
	"total_cents" integer NOT NULL,
	"status" varchar(24) DEFAULT 'confirmed' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_confirmation_code_unique" UNIQUE("confirmation_code")
);
--> statement-breakpoint
CREATE TABLE "reservations" (
	"id" serial PRIMARY KEY NOT NULL,
	"confirmation_code" varchar(24) NOT NULL,
	"location_slug" varchar(120) NOT NULL,
	"guest_name" varchar(160) NOT NULL,
	"guest_phone" varchar(60) NOT NULL,
	"guest_email" varchar(200),
	"reservation_date" varchar(10) NOT NULL,
	"reservation_time" varchar(8) NOT NULL,
	"guests" integer NOT NULL,
	"seating_zone" varchar(80) NOT NULL,
	"notes" text,
	"status" varchar(24) DEFAULT 'confirmed' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reservations_confirmation_code_unique" UNIQUE("confirmation_code")
);
--> statement-breakpoint
CREATE TABLE "roastery_beans" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(120) NOT NULL,
	"name" varchar(160) NOT NULL,
	"origin" varchar(160) NOT NULL,
	"region" varchar(160),
	"producer" varchar(160),
	"elevation" varchar(60) NOT NULL,
	"process" varchar(80) NOT NULL,
	"varietal" varchar(120),
	"roast_level" varchar(40) NOT NULL,
	"roast_score" integer DEFAULT 2 NOT NULL,
	"price_cents" integer NOT NULL,
	"bag_weight_grams" integer DEFAULT 250 NOT NULL,
	"tasting_notes" text[] DEFAULT '{}' NOT NULL,
	"description" text NOT NULL,
	"image_url" text,
	"accent" varchar(24) DEFAULT '#C68B59' NOT NULL,
	"is_limited" boolean DEFAULT false NOT NULL,
	"is_available" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "roastery_beans_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "locations_slug_idx" ON "locations" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "menu_items_category_idx" ON "menu_items" USING btree ("category");--> statement-breakpoint
CREATE UNIQUE INDEX "newsletter_email_idx" ON "newsletter_subscribers" USING btree ("email");--> statement-breakpoint
CREATE INDEX "order_items_order_idx" ON "order_items" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "orders_email_idx" ON "orders" USING btree ("customer_email");--> statement-breakpoint
CREATE INDEX "orders_confirmation_idx" ON "orders" USING btree ("confirmation_code");--> statement-breakpoint
CREATE INDEX "reservations_date_idx" ON "reservations" USING btree ("reservation_date");--> statement-breakpoint
CREATE UNIQUE INDEX "reservations_slot_idx" ON "reservations" USING btree ("location_slug","reservation_date","reservation_time","seating_zone","guest_phone");--> statement-breakpoint
CREATE INDEX "roastery_beans_origin_idx" ON "roastery_beans" USING btree ("origin");