import { config as loadEnv } from "dotenv";

// Load env BEFORE the db client is imported: `npm run db:seed` must work on a
// fresh clone with only `.env.local` present (no shell exports).
loadEnv({ path: ".env.local" });
loadEnv({ path: ".env" });

async function main() {
  const { getDb, schema } = await import("@/db/client");
  const db = getDb();
  console.log("🌱  Seeding AURELIA ROAST …");

  // ---------------------------------------------------------------- wipe ----
  await db.delete(schema.orderItems);
  await db.delete(schema.orders);
  await db.delete(schema.reservations);
  await db.delete(schema.newsletterSubscribers);
  await db.delete(schema.menuItems);
  await db.delete(schema.roasteryBeans);
  await db.delete(schema.locations);

  // ----------------------------------------------------------- menu items ----
  const menu = [
    // ---------------------------------------------------- Espresso Bar ----
    {
      slug: "aurelia-signature-espresso",
      name: "Aurelia Signature Espresso",
      category: "espresso",
      description:
        "Our house blend pulled at 9.2 bar — a syrupy double ristretto crowned with tiger-striped crema, finished with a whisper of orange blossom.",
      priceCents: 380,
      tastingNotes: ["Dark Cocoa", "Blood Orange", "Brown Sugar"],
      accent: "#C68B59",
      badge: "House Signature",
      isSignature: true,
      sortOrder: 1,
    },
    {
      slug: "mayfair-flat-white",
      name: "Mayfair Flat White",
      category: "espresso",
      description:
        "A silky 4oz pour of micro-foamed Jersey milk folded into our seasonal Kenyan espresso. Textured like velvet, sweet like toasted cream.",
      priceCents: 460,
      tastingNotes: ["Toasted Almond", "Vanilla Bean", "Malt"],
      accent: "#D9A066",
      isSignature: false,
      sortOrder: 2,
    },
    {
      slug: "saffron-honey-cortado",
      name: "Saffron & Honey Cortado",
      category: "espresso",
      description:
        "Equal parts espresso and steamed milk, spiked with Persian saffron honey and a dusting of wild cinnamon bark.",
      priceCents: 520,
      tastingNotes: ["Saffron", "Wildflower Honey", "Cinnamon"],
      accent: "#C68B59",
      badge: "Barista Pick",
      isSignature: true,
      sortOrder: 3,
    },
    {
      slug: "golden-turmeric-cappuccino",
      name: "Golden Turmeric Cappuccino",
      category: "espresso",
      description:
        "Espresso layered under a turmeric-and-cacao foam. Earthy, warming, and finished with a single thread of caramel.",
      priceCents: 490,
      tastingNotes: ["Turmeric", "Cacao Nib", "Caramel"],
      accent: "#D9A066",
      sortOrder: 4,
    },
    {
      slug: "brown-butter-cortado",
      name: "Brown-Butter Cortado",
      category: "espresso",
      description:
        "Nutty brown butter infused into whole milk, pulled short over a Brazilian cerrado espresso. Quietly indulgent.",
      priceCents: 500,
      tastingNotes: ["Brown Butter", "Hazelnut", "Molasses"],
      accent: "#BF7C4A",
      sortOrder: 5,
    },
    // ------------------------------------------------------- Cold Brews ----
    {
      slug: "midnight-cold-brew",
      name: "Midnight Cold Brew",
      category: "cold",
      description:
        "Steeped 18 hours in stone-filtered water, then gravity-filtered twice. Poured over a single hand-cut ice cube of espresso ice.",
      priceCents: 520,
      tastingNotes: ["Dark Chocolate", "Black Cherry", "Cedar"],
      accent: "#6F4E37",
      badge: "18-Hour Steep",
      isSignature: true,
      sortOrder: 6,
    },
    {
      slug: "caramel-cream-nitro",
      name: "Caramel Cream Nitro",
      category: "cold",
      description:
        "Nitro-charged cold brew cascading over salted caramel cream. Served with a nitro head so dense it holds a crema ring for minutes.",
      priceCents: 580,
      tastingNotes: ["Salted Caramel", "Vanilla Cream", "Cocoa"],
      accent: "#D9A066",
      sortOrder: 7,
    },
    {
      slug: "espresso-tonic-aurelia",
      name: "Espresso Tonic Aurelia",
      category: "cold",
      description:
        "Single-origin Ethiopian espresso floated over cinchona tonic and grapefruit peel. Bright, sparkling, faintly bitter.",
      priceCents: 540,
      tastingNotes: ["Bergamot", "Grapefruit Zest", "Jasmine"],
      accent: "#E0B57C",
      sortOrder: 8,
    },
    {
      slug: "orange-blossom-iced-latte",
      name: "Orange Blossom Iced Latte",
      category: "cold",
      description:
        "Cold-whipped milk, double espresso, and a house syrup of Seville orange and orange blossom water over a crystal-clear ice column.",
      priceCents: 560,
      tastingNotes: ["Orange Blossom", "Seville Orange", "Cream"],
      accent: "#D9A066",
      sortOrder: 9,
    },
    {
      slug: "cardamom-cold-foam-shakerato",
      name: "Cardamom Cold Foam Shakerato",
      category: "cold",
      description:
        "Hand-shaken espresso with green cardamom sugar, topped with a cloud of cardamom cold foam. Aerated for 40 seconds.",
      priceCents: 570,
      tastingNotes: ["Green Cardamom", "Palm Sugar", "Cream"],
      accent: "#C68B59",
      sortOrder: 10,
    },
    // ---------------------------------------------- Artisanal Pastries ----
    {
      slug: "vanilla-bean-kouign-amann",
      name: "Vanilla-Bean Kouign-Amann",
      category: "pastry",
      description:
        "Forty-two layers of laminated Breton dough, caramelised in copper moulds with Tahitian vanilla. Shatteringly crisp, molten centre.",
      priceCents: 480,
      tastingNotes: ["Tahitian Vanilla", "Cultured Butter", "Burnt Sugar"],
      accent: "#D9A066",
      badge: "Baked at 6am",
      isSignature: true,
      sortOrder: 11,
    },
    {
      slug: "pistachio-rose-croissant",
      name: "Pistachio & Rose Croissant",
      category: "pastry",
      description:
        "Twice-baked croissant filled with Sicilian pistachio cream and a trace of rose water, finished with crushed Bronte pistachios.",
      priceCents: 520,
      tastingNotes: ["Bronte Pistachio", "Rose Water", "Honey"],
      accent: "#C68B59",
      sortOrder: 12,
    },
    {
      slug: "espresso-caramel-babka",
      name: "Espresso Caramel Babka",
      category: "pastry",
      description:
        "Enriched brioche braided with espresso caramel and dark chocolate, glazed while still warm, salted with Maldon flakes.",
      priceCents: 540,
      tastingNotes: ["Espresso Caramel", "70% Chocolate", "Maldon Salt"],
      accent: "#8B5E3C",
      sortOrder: 13,
    },
    {
      slug: "olive-oil-citrus-loaf",
      name: "Olive Oil & Citrus Loaf",
      category: "pastry",
      description:
        "Sicilian olive oil cake scented with blood orange and rosemary, finished with a paper-thin citrus glaze.",
      priceCents: 460,
      tastingNotes: ["Blood Orange", "Rosemary", "Olive Oil"],
      accent: "#D9A066",
      sortOrder: 14,
    },
    {
      slug: "burnt-honey-financier",
      name: "Burnt Honey Financier",
      category: "pastry",
      description:
        "Brown-butter almond financiers glazed with burnt wildflower honey and a fragment of sea salt. Two per box.",
      priceCents: 420,
      tastingNotes: ["Burnt Honey", "Almond", "Sea Salt"],
      accent: "#C68B59",
      sortOrder: 15,
    },
  ];

  await db.insert(schema.menuItems).values(menu);

  // -------------------------------------------------------------- beans ----
  const beans = [
    {
      slug: "yirgacheffe-aricha-natural",
      name: "Aricha Natural",
      origin: "Ethiopia",
      region: "Yirgacheffe, Gedeo Zone",
      producer: "Aricha Washing Station — 412 smallholders",
      elevation: "1,950 – 2,150 m",
      process: "Natural, 21-day raised bed",
      varietal: "Heirloom Landrace",
      roastLevel: "light",
      roastScore: 1,
      priceCents: 2400,
      bagWeightGrams: 250,
      tastingNotes: ["Blueberry Jam", "Jasmine", "Bergamot"],
      description:
        "Sun-dried on raised African beds for three weeks, producing a wildly aromatic cup with a jammy blueberry core and an almost tea-like finish. Our most requested lot, roasted to order.",
      accent: "#E0B57C",
      isLimited: false,
      sortOrder: 1,
    },
    {
      slug: "huila-pink-bourbon",
      name: "Finca La Esperanza",
      origin: "Colombia",
      region: "Huila, Pitalito",
      producer: "Familia Ordoñez",
      elevation: "1,780 m",
      process: "Washed, 36-hour dry ferment",
      varietal: "Pink Bourbon",
      roastLevel: "light-medium",
      roastScore: 2,
      priceCents: 2650,
      bagWeightGrams: 250,
      tastingNotes: ["Red Apple", "Panela", "Toffee"],
      description:
        "A pink bourbon with the plush sweetness of panela and the snap of a fresh-picked red apple. Structured, forgiving, and beautiful as both filter and espresso.",
      accent: "#D9A066",
      isLimited: false,
      sortOrder: 2,
    },
    {
      slug: "nyeri-gichathaini-aa",
      name: "Gichathaini AA",
      origin: "Kenya",
      region: "Nyeri, Mathira",
      producer: "Gichathaini Factory",
      elevation: "1,860 m",
      process: "Washed, 48-hour soak",
      varietal: "SL28 · SL34",
      roastLevel: "light",
      roastScore: 1,
      priceCents: 2800,
      bagWeightGrams: 250,
      tastingNotes: ["Blackcurrant", "Rhubarb", "Cane Sugar"],
      description:
        "The screaming-bright acidity Kenyan coffee is famous for, held in perfect tension by a cane-sugar body. Bracing, blackcurrant-forward, endlessly layered as it cools.",
      accent: "#C68B59",
      isLimited: true,
      sortOrder: 3,
    },
    {
      slug: "antigua-volcan-fuego",
      name: "Volcán de Fuego",
      origin: "Guatemala",
      region: "Antigua, Sacatepéquez",
      producer: "Finca El Volcán",
      elevation: "1,620 m",
      process: "Washed, sun-dried patio",
      varietal: "Bourbon · Caturra",
      roastLevel: "medium",
      roastScore: 3,
      priceCents: 2350,
      bagWeightGrams: 250,
      tastingNotes: ["Milk Chocolate", "Orange Peel", "Almond"],
      description:
        "Volcanic soil and cool nights give this Antigua lot its famous chocolate-and-citrus balance. Our most versatile everyday bean — dial in espresso and it sings.",
      accent: "#8B5E3C",
      isLimited: false,
      sortOrder: 4,
    },
    {
      slug: "kerinci-honey-mandheling",
      name: "Kerinci Honey",
      origin: "Indonesia",
      region: "Sumatra, Kerinci Valley",
      producer: "Koerintji Barokah Bersama",
      elevation: "1,400 – 1,550 m",
      process: "Honey, 14-day",
      varietal: "Andung Sari · Typica",
      roastLevel: "medium-dark",
      roastScore: 4,
      priceCents: 2500,
      bagWeightGrams: 250,
      tastingNotes: ["Dark Plum", "Cocoa Nib", "Cedar"],
      description:
        "Deep, resinous and quietly sweet — the honey process rounds off Sumatra's legendary earthiness into something like dark plum compote.",
      accent: "#6F4E37",
      isLimited: false,
      sortOrder: 5,
    },
    {
      slug: "los-pirineos-geisha",
      name: "Los Pirineos Geisha",
      origin: "El Salvador",
      region: "Usulután, Tecapa-Chinameca",
      producer: "Gilberto Baraona",
      elevation: "1,450 m",
      process: "Black honey",
      varietal: "Panama Geisha",
      roastLevel: "light",
      roastScore: 1,
      priceCents: 4200,
      bagWeightGrams: 200,
      tastingNotes: ["White Peach", "Jasmin", "Lemongrass"],
      description:
        "A micro-lot of geisha grown on volcanic slopes and processed as black honey — florals for days, white peach sweetness, and a finish that lingers like perfume.",
      accent: "#E0B57C",
      isLimited: true,
      sortOrder: 6,
    },
  ];

  await db.insert(schema.roasteryBeans).values(beans);

  // ---------------------------------------------------------- locations ----
  const branches = [
    {
      slug: "mayfair-heritage-house",
      name: "Mayfair Heritage House",
      district: "Mayfair",
      city: "London",
      addressLine1: "18 Mount Street",
      addressLine2: "Mayfair",
      postcode: "W1K 2RP",
      phone: "+44 20 7946 0112",
      hours: [
        { days: "Mon – Fri", time: "07:00 – 19:00" },
        { days: "Saturday", time: "08:00 – 20:00" },
        { days: "Sunday", time: "09:00 – 17:00" },
      ],
      seatingZones: ["Heritage Salon", "Roastery Counter", "Private Library"],
      blurb:
        "Our original house: marble counters, brass shelving and the 1956 Probat roaster still turning in the window.",
      accent: "#C68B59",
      sortOrder: 1,
    },
    {
      slug: "soho-courtyard-lounge",
      name: "SoHo Courtyard Lounge",
      district: "SoHo",
      city: "London",
      addressLine1: "42 Earlham Street",
      addressLine2: "Seven Dials",
      postcode: "WC2H 9LR",
      phone: "+44 20 7946 0113",
      hours: [
        { days: "Mon – Fri", time: "07:30 – 20:00" },
        { days: "Saturday", time: "09:00 – 21:00" },
        { days: "Sunday", time: "09:00 – 18:00" },
      ],
      seatingZones: ["Courtyard Terrace", "Velvet Lounge", "Window Bar"],
      blurb:
        "A hidden courtyard of olive trees and linen parasols — all-day filter service with a natural wine list after five.",
      accent: "#D9A066",
      sortOrder: 2,
    },
    {
      slug: "difc-gate-village",
      name: "DIFC Gate Village",
      district: "Gate Village 4",
      city: "Dubai",
      addressLine1: "Gate Village 4, Level 2",
      addressLine2: "DIFC",
      postcode: "PO Box 506741",
      phone: "+971 4 794 6112",
      hours: [
        { days: "Sun – Thu", time: "07:00 – 22:00" },
        { days: "Sat", time: "08:00 – 23:00" },
        { days: "Friday", time: "10:00 – 23:00" },
      ],
      seatingZones: ["Terrace Majlis", "Gallery Bar", "Boardroom Table"],
      blurb:
        "Travertine, rattan and the scent of cardamom — our Gulf flagship brings the roastery east with a dedicated cupping bar.",
      accent: "#BF7C4A",
      sortOrder: 3,
    },
  ];

  await db.insert(schema.locations).values(branches);

  console.log(`✅  Seeded ${menu.length} menu items, ${beans.length} bean lots, ${branches.length} locations.`);
  process.exit(0);
}

main().catch((err) => {
  console.error("❌  Seed failed:", err);
  process.exit(1);
});
