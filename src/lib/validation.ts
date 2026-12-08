import { z } from "zod";

const phone = z
  .string()
  .trim()
  .min(6, "Enter a reachable phone number")
  .max(32, "Phone number is too long")
  .regex(/^[+()\-\s\d]+$/, "Phone may only contain digits, spaces and + ( ) -");

export const orderItemSchema = z.object({
  productType: z.enum(["menu", "bean"]),
  slug: z.string().min(1).max(120),
  variant: z.string().max(80).nullish(),
  quantity: z.number().int().min(1).max(50),
});

export const createOrderSchema = z
  .object({
    customerName: z.string().trim().min(2, "Please share your name").max(160),
    customerEmail: z.string().trim().email("Enter a valid email address").max(200),
    customerPhone: phone,
    fulfilment: z.enum(["pickup", "delivery"]),
    locationSlug: z.string().max(120).nullish(),
    addressLine1: z.string().trim().max(200).nullish(),
    addressLine2: z.string().trim().max(200).nullish(),
    city: z.string().trim().max(120).nullish(),
    postcode: z.string().trim().max(40).nullish(),
    notes: z.string().trim().max(600).nullish(),
    items: z.array(orderItemSchema).min(1, "Your cart is empty").max(50),
  })
  .superRefine((val, ctx) => {
    if (val.fulfilment === "pickup" && !val.locationSlug) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["locationSlug"],
        message: "Choose a pickup house",
      });
    }
    if (val.fulfilment === "delivery") {
      const required: ["addressLine1" | "city" | "postcode", string][] = [
        ["addressLine1", "Street address is required"],
        ["city", "City is required"],
        ["postcode", "Postcode is required"],
      ];
      for (const [field, message] of required) {
        if (!val[field]?.toString().trim()) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, path: [field], message });
        }
      }
    }
  });

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

const futureDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Use the date picker")
  .refine((v) => {
    const d = new Date(`${v}T12:00:00Z`);
    if (Number.isNaN(d.getTime())) return false;
    const today = new Date();
    const todayUTC = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
    );
    const max = new Date(todayUTC.getTime() + 120 * 86_400_000);
    return d >= todayUTC && d <= max;
  }, "Choose a date within the next 120 days");

export const createReservationSchema = z.object({
  locationSlug: z.string().min(1, "Choose a house").max(120),
  reservationDate: futureDate,
  reservationTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a service time"),
  guests: z.number().int().min(1, "At least one guest").max(12, "Parties above 12 — call us"),
  seatingZone: z.string().min(1, "Choose a seating zone").max(80),
  guestName: z.string().trim().min(2, "Please share your name").max(160),
  guestPhone: phone,
  guestEmail: z
    .union([z.string().trim().email(), z.literal("")])
    .optional()
    .transform((v) => (v ? v : null)),
  notes: z.string().trim().max(600).nullish(),
});

export type CreateReservationInput = z.infer<typeof createReservationSchema>;

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(200),
  source: z.string().trim().max(60).optional(),
});

export const lookupQuerySchema = z
  .string()
  .trim()
  .transform((v) => v.toUpperCase())
  .refine((v) => /^[A-Z0-9-]{6,24}$/.test(v), "Enter a valid confirmation code");

export function zodMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Please check the form and try again";
}

export function zodFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
