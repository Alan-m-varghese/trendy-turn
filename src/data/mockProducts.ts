import { Collection, Product, ProductCategory, Testimonial } from "@/types";

export const CATEGORIES: ProductCategory[] = [
  "Home & Living",
  "Car & Utility",
  "Hair & Style",
  "Gift Hampers",
];

export const COLLECTIONS: Collection[] = [
  {
    slug: "viral-daily-finds",
    title: "Viral Daily Finds",
    subtitle: "Customer favorites—inflatable loungers, foam sprayers & everyday upgrades",
    tag: "Trending Picks",
    image: "/images/prod-inflatable-sofa.jpg",
    href: "/shop?collection=viral-daily-finds",
  },
  {
    slug: "auto-home-care",
    title: "Auto & Home Utility",
    subtitle: "48V cordless washers, snow-foam sprayers & 46-piece socket tool kits",
    tag: "Heavy-Duty Utility",
    image: "/images/prod-washer-kit.jpg",
    href: "/shop?collection=auto-home-care",
  },
  {
    slug: "accessories-watches",
    title: "Watches & Hair Style",
    subtitle: "Matte black Arabic dial watches & tropical plumeria claw clips",
    tag: "Everyday Accessories",
    image: "/images/prod-arabic-watch.jpg",
    href: "/shop?collection=accessories-watches",
  },
  {
    slug: "curated-hampers",
    title: "Curated Gift Hampers",
    subtitle: "Ready-to-gift boxes for birthdays, anniversaries & festive occasions",
    tag: "Gift Ready",
    image: "/images/prod-gift-hamper.jpg",
    href: "/shop?collection=curated-hampers",
  },
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: "tt-home-01",
    slug: "inflatable-sofa-with-matching-ottoman",
    name: "Inflatable Sofa with Matching Ottoman",
    subtitle: "Flocked Velvet Air Lounger + Footrest",
    category: "Home & Living",
    collection: "viral-daily-finds",
    price: 1499,
    compareAtPrice: 2199,
    badge: "Best Seller",
    rating: 4.9,
    reviewCount: 184,
    inStock: true,
    isBestSeller: true,
    isNew: true,
    popularityScore: 98,
    createdAt: "2026-11-28",
    images: [
      "/images/prod-inflatable-sofa.jpg",
      "/images/hero-daily-finds.jpg",
    ],
    colors: [
      { name: "Slate Navy & Black", hex: "#28394F", inStock: true },
      { name: "Oxblood Red & Black", hex: "#7A0D09", inStock: true },
      { name: "Charcoal Grey", hex: "#3A3A3C", inStock: false },
    ],
    sizes: [
      { label: "Sofa + Ottoman Set", inStock: true },
      { label: "With Electric Pump", inStock: true },
    ],
    variantMatrix: [
      { color: "Slate Navy & Black", size: "Sofa + Ottoman Set", stock: 18 },
      { color: "Slate Navy & Black", size: "With Electric Pump", stock: 11 },
      { color: "Oxblood Red & Black", size: "Sofa + Ottoman Set", stock: 9 },
      { color: "Oxblood Red & Black", size: "With Electric Pump", stock: 5 },
      { color: "Charcoal Grey", size: "Sofa + Ottoman Set", stock: 0 },
      { color: "Charcoal Grey", size: "With Electric Pump", stock: 0 },
    ],
    description:
      "Ultra-comfortable ergonomic air lounger paired with a matching round ottoman footrest. Built with heavy-duty puncture-resistant PVC base and a soft flocked velvety top—inflates in minutes for bedrooms, balconies, hostels, or movie nights.",
    editorialNote:
      "Tested for daily lounging support and folds completely flat in under two minutes when not in use.",
    details: [
      "Includes 1 ergonomic air lounge sofa + 1 matching round ottoman",
      "Supports up to 130 kg with reinforced leak-proof double-lock valve",
      "Soft flocked water-resistant top surface for skin comfort",
      "Folds compactly into a backpack or closet shelf",
    ],
    materialsAndCare: [
      "Wipe clean with a damp cloth and mild soap.",
      "Keep away from sharp metal edges and open flames.",
    ],
    shippingAndReturns:
      "Free pan-India prepaid delivery included. Quality-checked and dispatched within 24 hours. All sales are final (no general returns; verified transit damage replaced with unboxing video).",
  },
  {
    id: "tt-car-01",
    slug: "manual-pressure-foam-sprayer",
    name: "Foam Spray Washer Bottle (2L)",
    subtitle: "Thick Snow-Foam Pump Sprayer",
    category: "Car & Utility",
    collection: "viral-daily-finds",
    price: 499,
    compareAtPrice: 799,
    badge: "Free Shipping",
    rating: 4.8,
    reviewCount: 246,
    inStock: true,
    isBestSeller: true,
    isNew: false,
    popularityScore: 99,
    createdAt: "2026-11-15",
    images: [
      "/images/prod-foam-sprayer.jpg",
      "/images/prod-washer-kit.jpg",
    ],
    colors: [
      { name: "Aqua & Translucent", hex: "#4DB6AC", inStock: true },
      { name: "Matte Black Nozzle", hex: "#1F1F21", inStock: true },
    ],
    sizes: [
      { label: "2 Litre Bottle", inStock: true },
      { label: "2L + Wash Mitt", inStock: true },
    ],
    variantMatrix: [
      { color: "Aqua & Translucent", size: "2 Litre Bottle", stock: 34 },
      { color: "Aqua & Translucent", size: "2L + Wash Mitt", stock: 16 },
      { color: "Matte Black Nozzle", size: "2 Litre Bottle", stock: 14 },
      { color: "Matte Black Nozzle", size: "2L + Wash Mitt", stock: 8 },
    ],
    description:
      "Just ₹499 including shipping! Hand-pumped 2L pressurized snow-foam sprayer engineered for thick car & bike wash foam without needing electricity or a pressure washer machine. Also includes an interchangeable mist nozzle for garden watering and home cleaning.",
    editorialNote:
      "Our top-selling everyday utility spray—15 quick pumps produce dense, clingy foam across your entire bike or hatchback.",
    details: [
      "2-litre graduated translucent bottle with heavy-duty HDPE body",
      "Dual nozzle tips: dense fan foam nozzle + fine mist water spray nozzle",
      "Ergonomic thumb trigger lock for continuous hands-free spraying",
      "Built-in pressure release safety valve",
    ],
    materialsAndCare: [
      "Rinse tank with clean water after using car shampoo.",
      "Release top air pressure via safety valve before opening lid.",
    ],
    shippingAndReturns:
      "Just ₹499 including pan-India prepaid shipping! UPI, RuPay, Visa & Mastercard supported across 19,000+ pin codes. No COD or returns.",
  },
  {
    id: "tt-car-02",
    slug: "cordless-48v-pressure-washer-kit",
    name: "48V Cordless Pressure Washer Kit",
    subtitle: "Dual-Battery Portable Car & Home Washer",
    category: "Car & Utility",
    collection: "auto-home-care",
    price: 1899,
    compareAtPrice: 2799,
    badge: "Best Seller",
    rating: 4.9,
    reviewCount: 152,
    inStock: true,
    isBestSeller: true,
    isNew: true,
    popularityScore: 96,
    createdAt: "2026-12-01",
    images: [
      "/images/prod-washer-kit.jpg",
      "/images/prod-foam-sprayer.jpg",
    ],
    colors: [{ name: "Stealth Black Hard Case", hex: "#1C1B1B", inStock: true }],
    sizes: [
      { label: "Dual 48V Battery Kit", inStock: true },
      { label: "Single Battery Kit", inStock: false },
    ],
    variantMatrix: [
      { color: "Stealth Black Hard Case", size: "Dual 48V Battery Kit", stock: 12 },
      { color: "Stealth Black Hard Case", size: "Single Battery Kit", stock: 0 },
    ],
    description:
      "Complete portable cordless pressure washer gun packed inside a heavy-duty molded carry case. Draws water straight from any bucket—ideal for apartment parking car washes, bikes, AC outdoor units, balconies, and tiles without needing a tap connection.",
    editorialNote:
      "Comes ready with two 48V rechargeable Li-Ion batteries, 5m suction hose, foam cannon bottle, filter basket, and multi-angle nozzles.",
    details: [
      "Includes 2x 48V Li-Ion battery packs + fast wall charger",
      "5-meter flexible inlet hose with weighted bucket filter",
      "Snap-on soap/foam dispenser bottle + 0° and 40° jet nozzles",
      "Heavy-duty molded storage briefcase keeps every accessory organized",
    ],
    materialsAndCare: [
      "Always attach the inlet filter when drawing water from a bucket.",
      "Recharge batteries fully before long-term storage.",
    ],
    shippingAndReturns:
      "Free insured pan-India express delivery on prepaid orders. Tested prior to dispatch; no general returns.",
  },
  {
    id: "tt-hair-01",
    slug: "tropical-flower-claw-clips-3pc",
    name: "Flower Claw Clips (3 Pieces Pack)",
    subtitle: "Glossy Plumeria Hair Clips · Free Delivery",
    category: "Hair & Style",
    collection: "accessories-watches",
    price: 159,
    compareAtPrice: 249,
    badge: "Free Shipping",
    rating: 4.9,
    reviewCount: 318,
    inStock: true,
    isBestSeller: true,
    isNew: false,
    popularityScore: 97,
    createdAt: "2026-11-20",
    images: [
      "/images/prod-flower-clips.jpg",
      "/images/hero-daily-finds.jpg",
    ],
    colors: [
      { name: "Assorted Pastel Trio", hex: "#EC7FA9", inStock: true },
      { name: "Ivory & Aqua Trio", hex: "#4FB3BF", inStock: true },
      { name: "Sunset Pink & Yellow", hex: "#F4C542", inStock: true },
    ],
    sizes: [
      { label: "3 Pieces (₹159)", inStock: true },
      { label: "6 Pieces Value (₹289)", inStock: true },
    ],
    variantMatrix: [
      { color: "Assorted Pastel Trio", size: "3 Pieces (₹159)", stock: 45 },
      { color: "Assorted Pastel Trio", size: "6 Pieces Value (₹289)", stock: 28 },
      { color: "Ivory & Aqua Trio", size: "3 Pieces (₹159)", stock: 30 },
      { color: "Ivory & Aqua Trio", size: "6 Pieces Value (₹289)", stock: 19 },
      { color: "Sunset Pink & Yellow", size: "3 Pieces (₹159)", stock: 22 },
      { color: "Sunset Pink & Yellow", size: "6 Pieces Value (₹289)", stock: 14 },
    ],
    description:
      "Viral glossy plumeria flower hair claw clips with strong non-slip internal springs that hold thick, curly, or straight hair comfortably all day. Zero delivery charges—3 pieces at ₹159 or upgrade to the 6-piece bundle.",
    editorialNote:
      "One of our highest-repeat accessories—lightweight resin finish with vibrant gradient petals.",
    details: [
      "Durable acrylic resin with smooth snag-free rounded teeth",
      "Strong metal spring grip suited for half-up styles or full buns",
      "Available in curated 3-piece or 6-piece rainbow assortments",
    ],
    materialsAndCare: [
      "Wipe with a dry microfiber cloth to maintain glossy petal shine.",
    ],
    shippingAndReturns:
      "Zero delivery charges across India on prepaid orders! No returns or exchanges.",
  },
  {
    id: "tt-hair-02",
    slug: "tropical-flower-claw-clips-6pc",
    name: "Flower Claw Clips (6 Pieces Bundle)",
    subtitle: "Full Plumeria Shade Collection · No Extra Charges",
    category: "Hair & Style",
    collection: "viral-daily-finds",
    price: 289,
    compareAtPrice: 449,
    badge: "Free Shipping",
    rating: 4.9,
    reviewCount: 205,
    inStock: true,
    isBestSeller: false,
    isNew: true,
    popularityScore: 92,
    createdAt: "2026-12-03",
    images: [
      "/images/prod-flower-clips.jpg",
      "/images/prod-gift-hamper.jpg",
    ],
    colors: [{ name: "Full 6-Shade Mix", hex: "#50B7C1", inStock: true }],
    sizes: [{ label: "6 Pieces Box", inStock: true }],
    variantMatrix: [
      { color: "Full 6-Shade Mix", size: "6 Pieces Box", stock: 36 },
    ],
    description:
      "All six signature plumeria shades—Ivory Yellow, Ocean Aqua, Rose Pink, Soft Lavender, Coral Peach, and Buttercup—bundled at ₹289 with zero delivery charges. Ideal for everyday rotation or sharing with friends.",
    editorialNote:
      "Pairs effortlessly as an add-on inside birthday or bridesmaids gift hampers.",
    details: [
      "Includes 6 full-size 8cm tropical plumeria claw clips",
      "No delivery charges and no hidden extra fees",
      "Packed securely in crush-proof bubble box",
    ],
    materialsAndCare: [
      "Avoid spraying hairspray directly over glossy finish.",
    ],
    shippingAndReturns:
      "Free pan-India delivery with zero extra charges.",
  },
  {
    id: "tt-watch-01",
    slug: "matte-black-arabic-dial-watch",
    name: "Matte Black Arabic Dial Watch",
    subtitle: "Minimalist Stealth Bracelet Timepiece",
    category: "Hair & Style",
    collection: "accessories-watches",
    price: 799,
    compareAtPrice: 1499,
    badge: "New Arrival",
    rating: 4.8,
    reviewCount: 119,
    inStock: true,
    isBestSeller: true,
    isNew: true,
    popularityScore: 95,
    createdAt: "2026-12-05",
    images: [
      "/images/prod-arabic-watch.jpg",
      "/images/hero-daily-finds.jpg",
    ],
    colors: [
      { name: "All Matte Black", hex: "#141416", inStock: true },
      { name: "Graphite Smoke", hex: "#3B3C40", inStock: false },
    ],
    sizes: [
      { label: "Standard (40mm)", inStock: true },
      { label: "With Gift Box", inStock: true },
    ],
    variantMatrix: [
      { color: "All Matte Black", size: "Standard (40mm)", stock: 21 },
      { color: "All Matte Black", size: "With Gift Box", stock: 14 },
      { color: "Graphite Smoke", size: "Standard (40mm)", stock: 0 },
      { color: "Graphite Smoke", size: "With Gift Box", stock: 0 },
    ],
    description:
      "Stealth monochrome minimalist watch featuring raised glossy Eastern Arabic numerals against a matte obsidian dial and an integrated octagonal-bezel matte link bracelet. Lightweight, unisex, and built for everyday wear or gifting.",
    editorialNote:
      "A signature everyday timepiece—pairs cleanly with both casual streetwear and formal black shirts.",
    details: [
      "40mm matte-finished octagonal case with mineral crystal glass",
      "Precision Japanese quartz movement with pre-installed battery",
      "Integrated matte link strap with butterfly deployment clasp",
      "Splash-resistant for daily handwash & rain",
    ],
    materialsAndCare: [
      "Do not submerge while swimming or showering.",
      "Wipe matte strap with a soft dry cloth after wear.",
    ],
    shippingAndReturns:
      "Free shipping across India. Optional crimson gift box available.",
  },
  {
    id: "tt-car-03",
    slug: "precision-46-piece-tool-kit",
    name: "46-Piece Precision Socket & Tool Kit",
    subtitle: "Chrome Vanadium Bike, Car & Home Repair Box",
    category: "Car & Utility",
    collection: "auto-home-care",
    price: 899,
    compareAtPrice: 1499,
    badge: "New Arrival",
    rating: 4.8,
    reviewCount: 94,
    inStock: true,
    isBestSeller: false,
    isNew: true,
    popularityScore: 89,
    createdAt: "2026-11-25",
    images: [
      "/images/prod-tool-kit.jpg",
      "/images/prod-washer-kit.jpg",
    ],
    colors: [
      { name: "Matte Black Case", hex: "#1D1D1F", inStock: true },
      { name: "Crimson Red Case", hex: "#7A0D09", inStock: true },
    ],
    sizes: [{ label: "46-Piece Complete Set", inStock: true }],
    variantMatrix: [
      { color: "Matte Black Case", size: "46-Piece Complete Set", stock: 19 },
      { color: "Crimson Red Case", size: "46-Piece Complete Set", stock: 10 },
    ],
    description:
      "Every household and two-wheeler owner's go-to 46-piece chrome vanadium socket, ratchet wrench, extension bar, and screwdriver bit kit neatly fitted in a compact hard carry case.",
    editorialNote:
      "Fits effortlessly under a car seat or inside a bike storage box for instant roadside and home fixes.",
    details: [
      "1/4-inch reversible quick-release ratchet handle with soft-grip",
      "13 metric sockets (4mm to 14mm) + 21 screwdriver & Torx/Allen bits",
      "Flexible extension bar, sliding T-bar & universal joint adapter",
      "Drop-forged chrome vanadium steel with rust-resistant finish",
    ],
    materialsAndCare: [
      "Snap each socket back into its labeled slot after use.",
      "Keep dry to preserve smooth ratchet gear action.",
    ],
    shippingAndReturns:
      "Free pan-India courier delivery on prepaid orders. Inspected and sealed prior to dispatch.",
  },
  {
    id: "tt-gift-01",
    slug: "crimson-celebration-gift-hamper",
    name: "Crimson Celebration Gift Hamper",
    subtitle: "Curated Candle, Watch/Accessory & Keepsake Box",
    category: "Gift Hampers",
    collection: "curated-hampers",
    price: 999,
    compareAtPrice: 1599,
    badge: "Best Seller",
    rating: 5.0,
    reviewCount: 87,
    inStock: true,
    isBestSeller: true,
    isNew: true,
    popularityScore: 94,
    createdAt: "2026-12-06",
    images: [
      "/images/prod-gift-hamper.jpg",
      "/images/hero-daily-finds.jpg",
    ],
    colors: [
      { name: "Signature Crimson Box", hex: "#7A0D09", inStock: true },
      { name: "Warm Ivory Ribbon Box", hex: "#EDE2D8", inStock: true },
    ],
    sizes: [
      { label: "Standard Hamper", inStock: true },
      { label: "Deluxe (+ Custom Note)", inStock: true },
    ],
    variantMatrix: [
      { color: "Signature Crimson Box", size: "Standard Hamper", stock: 15 },
      { color: "Signature Crimson Box", size: "Deluxe (+ Custom Note)", stock: 11 },
      { color: "Warm Ivory Ribbon Box", size: "Standard Hamper", stock: 8 },
      { color: "Warm Ivory Ribbon Box", size: "Deluxe (+ Custom Note)", stock: 6 },
    ],
    description:
      "Thoughtfully packed inside our signature deep crimson keepsake box tied with satin ribbon—featuring a soy-wax amber jar candle, matte black insulated flask, artisanal treats, and curated daily accessories ready for birthdays, anniversaries, or corporate gifting.",
    editorialNote:
      "Arrives gift-wrapped in protective outer packaging with a complimentary handwritten message card.",
    details: [
      "Reusable rigid crimson & ivory magnetic keepsake box",
      "Includes scented jar candle, matte flask & curated daily accessories",
      "Optional complimentary personalized gift card inside",
    ],
    materialsAndCare: [
      "Store chocolates/candles in a cool dry spot prior to gifting.",
    ],
    shippingAndReturns:
      "Free pan-India express shipping. Same-day dispatch for orders placed before 2 PM.",
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "rev-1",
    name: "Nikhil Varma",
    location: "Kochi, KL",
    productPurchased: "48V Cordless Pressure Washer Kit",
    rating: 5,
    quote:
      "Washed my Royal Enfield and hatchback using just two buckets in our apartment parking lot. Great pressure and the dual battery setup is super convenient.",
  },
  {
    id: "rev-2",
    name: "Diya Menon",
    location: "Bengaluru, KA",
    productPurchased: "Flower Claw Clips (6 Pieces Bundle)",
    rating: 5,
    quote:
      "Ordered the 6-piece bundle—super glossy, holds thick hair easily, and really arrived with zero delivery charges!",
  },
  {
    id: "rev-3",
    name: "Arjun Deshmukh",
    location: "Pune, MH",
    productPurchased: "Matte Black Arabic Dial Watch",
    rating: 5,
    quote:
      "The all-black Arabic dial looks way more expensive than ₹799. Also grabbed the ₹499 foam sprayer for my scooter—both arrived neatly packed.",
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return MOCK_PRODUCTS.find((p) => p.slug === slug);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  return MOCK_PRODUCTS.filter(
    (p) =>
      p.id !== product.id &&
      (p.category === product.category || p.collection === product.collection)
  ).slice(0, limit);
}
