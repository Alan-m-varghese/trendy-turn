-- Trendy Turn (Online Shoppy) — Initial Seed Data
-- Run after supabase/schema.sql in Supabase SQL Editor.

insert into public.categories (name, slug, subtitle, tag, image_url)
values
  ('Home & Living', 'home-living', 'Inflatable loungers & practical home comfort upgrades', 'Trending Picks', '/images/prod-inflatable-sofa.jpg'),
  ('Car & Utility', 'car-utility', '48V cordless washers, snow-foam sprayers & 46-piece socket tool kits', 'Heavy-Duty Utility', '/images/prod-washer-kit.jpg'),
  ('Hair & Style', 'hair-style', 'Matte black Arabic dial watches & tropical plumeria claw clips', 'Everyday Accessories', '/images/prod-arabic-watch.jpg'),
  ('Gift Hampers', 'gift-hampers', 'Ready-to-gift boxes for birthdays, anniversaries & festive occasions', 'Gift Ready', '/images/prod-gift-hamper.jpg')
on conflict (slug) do nothing;

-- Products
with cat as (
  select id, slug from public.categories
)
insert into public.products (title, slug, description, category_id, base_price, compare_at_price, gst_percent, sku, tags, is_active, is_featured, images)
values
  (
    'Inflatable Sofa with Matching Ottoman',
    'inflatable-sofa-with-matching-ottoman',
    'Ultra-comfortable ergonomic air lounger paired with a matching round ottoman footrest. Built with heavy-duty puncture-resistant PVC base and a soft flocked velvety top—inflates in minutes for bedrooms, balconies, hostels, or movie nights.',
    (select id from cat where slug = 'home-living'),
    1499,
    2199,
    18,
    'TT-INFL-SOFA-01',
    array['Home & Living', 'Best Seller', 'Pan-India'],
    true,
    true,
    '["/images/prod-inflatable-sofa.jpg", "/images/hero-daily-finds.jpg"]'::jsonb
  ),
  (
    'Foam Spray Washer Bottle (2L)',
    'manual-pressure-foam-sprayer',
    'Just ₹499 including shipping! Hand-pumped 2L pressurized snow-foam sprayer engineered for thick car & bike wash foam without needing electricity or a pressure washer machine.',
    (select id from cat where slug = 'car-utility'),
    499,
    799,
    18,
    'TT-FOAM-2L-02',
    array['Car & Utility', 'Free Shipping', 'Best Seller'],
    true,
    true,
    '["/images/prod-foam-sprayer.jpg", "/images/prod-washer-kit.jpg"]'::jsonb
  ),
  (
    '48V Cordless Pressure Washer Kit',
    'cordless-48v-pressure-washer-kit',
    'Complete portable cordless pressure washer gun packed inside a heavy-duty molded carry case. Draws water straight from any bucket—ideal for apartment parking car washes, bikes, AC units, and balconies.',
    (select id from cat where slug = 'car-utility'),
    1899,
    2799,
    18,
    'TT-WASHER-48V-03',
    array['Car & Utility', 'Best Seller'],
    true,
    true,
    '["/images/prod-washer-kit.jpg", "/images/prod-foam-sprayer.jpg"]'::jsonb
  ),
  (
    'Flower Claw Clips (3 Pieces Pack)',
    'tropical-flower-claw-clips-3pc',
    'Glossy plumeria flower hair claw clips with strong non-slip internal springs that hold thick, curly, or straight hair comfortably all day. Zero delivery charges—3 pieces at ₹159 or 6-piece bundle at ₹289.',
    (select id from cat where slug = 'hair-style'),
    159,
    249,
    12,
    'TT-CLIP-3PC-04',
    array['Hair & Style', 'Free Shipping', 'Best Seller'],
    true,
    true,
    '["/images/prod-flower-clips.jpg", "/images/hero-daily-finds.jpg"]'::jsonb
  ),
  (
    'Flower Claw Clips (6 Pieces Bundle)',
    'tropical-flower-claw-clips-6pc',
    'All six signature plumeria shades bundled at ₹289 with zero delivery charges. Ideal for everyday rotation or sharing with friends.',
    (select id from cat where slug = 'hair-style'),
    289,
    449,
    12,
    'TT-CLIP-6PC-05',
    array['Hair & Style', 'Free Shipping'],
    true,
    false,
    '["/images/prod-flower-clips.jpg", "/images/prod-gift-hamper.jpg"]'::jsonb
  ),
  (
    'Matte Black Arabic Dial Watch',
    'matte-black-arabic-dial-watch',
    'Stealth monochrome minimalist watch featuring raised glossy Eastern Arabic numerals against a matte obsidian dial and an integrated octagonal-bezel matte link bracelet.',
    (select id from cat where slug = 'hair-style'),
    799,
    1499,
    18,
    'TT-WATCH-BLK-06',
    array['Hair & Style', 'Best Seller', 'New Arrival'],
    true,
    true,
    '["/images/prod-arabic-watch.jpg", "/images/hero-daily-finds.jpg"]'::jsonb
  ),
  (
    '46-Piece Precision Socket & Tool Kit',
    'precision-46-piece-tool-kit',
    'Every household and two-wheeler owner''s go-to 46-piece chrome vanadium socket, ratchet wrench, extension bar, and screwdriver bit kit neatly fitted in a compact hard carry case.',
    (select id from cat where slug = 'car-utility'),
    899,
    1499,
    18,
    'TT-TOOL-46-07',
    array['Car & Utility', 'New Arrival'],
    true,
    false,
    '["/images/prod-tool-kit.jpg", "/images/prod-washer-kit.jpg"]'::jsonb
  ),
  (
    'Crimson Celebration Gift Hamper',
    'crimson-celebration-gift-hamper',
    'Thoughtfully packed inside our signature deep crimson keepsake box tied with satin ribbon—featuring a soy-wax amber jar candle, matte black insulated flask, artisanal treats, and curated daily accessories.',
    (select id from cat where slug = 'gift-hampers'),
    999,
    1599,
    12,
    'TT-GIFT-HAMP-08',
    array['Gift Hampers', 'Best Seller'],
    true,
    true,
    '["/images/prod-gift-hamper.jpg", "/images/hero-daily-finds.jpg"]'::jsonb
  )
on conflict (slug) do nothing;

-- Variants for each seeded product
insert into public.product_variants (product_id, name, sku, price, stock_quantity)
select p.id, v.name, v.sku, v.price, v.stock
from public.products p
join (
  values
    ('inflatable-sofa-with-matching-ottoman', 'Slate Navy & Black / Sofa + Ottoman Set', 'TT-INFL-SOFA-01-NVY', 1499, 18),
    ('inflatable-sofa-with-matching-ottoman', 'Slate Navy & Black / With Electric Pump', 'TT-INFL-SOFA-01-PMP', 1799, 11),
    ('inflatable-sofa-with-matching-ottoman', 'Oxblood Red & Black / Sofa + Ottoman Set', 'TT-INFL-SOFA-01-RED', 1499, 9),
    ('manual-pressure-foam-sprayer', 'Aqua & Translucent / 2 Litre Bottle', 'TT-FOAM-2L-02-AQA', 499, 34),
    ('manual-pressure-foam-sprayer', 'Aqua & Translucent / 2L + Wash Mitt', 'TT-FOAM-2L-02-MIT', 649, 16),
    ('cordless-48v-pressure-washer-kit', 'Stealth Black Hard Case / Dual 48V Battery Kit', 'TT-WASHER-48V-03-DUAL', 1899, 12),
    ('cordless-48v-pressure-washer-kit', 'Stealth Black Hard Case / Single Battery Kit', 'TT-WASHER-48V-03-SNGL', 1599, 0),
    ('tropical-flower-claw-clips-3pc', 'Assorted Pastel Trio / 3 Pieces', 'TT-CLIP-3PC-04-PST', 159, 45),
    ('tropical-flower-claw-clips-3pc', 'Assorted Pastel Trio / 6 Pieces Value', 'TT-CLIP-3PC-04-6PC', 289, 28),
    ('tropical-flower-claw-clips-6pc', 'Full 6-Shade Mix / 6 Pieces Box', 'TT-CLIP-6PC-05-MIX', 289, 36),
    ('matte-black-arabic-dial-watch', 'All Matte Black / Standard (40mm)', 'TT-WATCH-BLK-06-STD', 799, 21),
    ('matte-black-arabic-dial-watch', 'All Matte Black / With Gift Box', 'TT-WATCH-BLK-06-BOX', 899, 14),
    ('precision-46-piece-tool-kit', 'Matte Black Case / 46-Piece Complete Set', 'TT-TOOL-46-07-BLK', 899, 19),
    ('precision-46-piece-tool-kit', 'Crimson Red Case / 46-Piece Complete Set', 'TT-TOOL-46-07-RED', 899, 10),
    ('crimson-celebration-gift-hamper', 'Signature Crimson Box / Standard Hamper', 'TT-GIFT-HAMP-08-STD', 999, 15),
    ('crimson-celebration-gift-hamper', 'Signature Crimson Box / Deluxe (+ Custom Note)', 'TT-GIFT-HAMP-08-DLX', 1199, 11)
) as v(slug, name, sku, price, stock) on p.slug = v.slug
where not exists (
  select 1 from public.product_variants pv where pv.sku = v.sku
);

-- Coupons
insert into public.coupons (code, discount_type, discount_value, min_order_amount, max_uses, used_count, expires_at, is_active)
values
  ('TRENDY15', 'percentage', 15, 499, 1000, 142, '2027-03-31T23:59:59Z', true),
  ('TURN10', 'percentage', 10, 299, 500, 68, '2027-01-31T23:59:59Z', true),
  ('FESTIVE200', 'flat', 200, 1499, 300, 39, '2027-02-28T23:59:59Z', true)
on conflict (code) do nothing;

-- Hero Banner Store Setting
insert into public.store_settings (key, value)
values (
  'hero_banner',
  '{
    "headline": "Smart Daily Finds,",
    "accentHeadline": "Built For Everyday.",
    "subheadline": "Shop practical everyday essentials—from ₹499 snow-foam sprayers, 48V car washers, and 46-piece tool kits to inflatable loungers, Arabic dial watches, flower claw clips, and curated gift hampers.",
    "primaryCtaLabel": "Shop All Daily Finds",
    "primaryCtaHref": "/shop",
    "secondaryCtaLabel": "Explore Gift Hampers",
    "secondaryCtaHref": "/shop?collection=curated-hampers",
    "backgroundImage": "/images/hero-daily-finds.jpg",
    "updatedAt": "2026-12-12"
  }'::jsonb
)
on conflict (key) do nothing;
