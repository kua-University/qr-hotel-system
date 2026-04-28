-- =====================================================
-- SIMPLIFIED BULK DATA GENERATION (NO LOOPS, NO ERRORS)
-- =====================================================

-- 1. Generate 100 additional menu items (IDs 9-108)
INSERT INTO menu_items (id, name, description, price, category, image_url, is_available)
SELECT 
    i,
    'Item ' || i,
    'Delicious ' || 
    CASE (i % 3)
        WHEN 0 THEN 'food'
        WHEN 1 THEN 'drink'
        ELSE 'special'
    END,
    (random() * 25 + 5)::numeric(10,2),
    CASE (i % 3)
        WHEN 0 THEN 'Foods'
        WHEN 1 THEN 'Drinks'
        ELSE 'Specials'
    END,
    'https://picsum.photos/id/' || (i % 200 + 1) || '/300/200',
    true
FROM generate_series(9, 108) i
ON CONFLICT (id) DO NOTHING;

-- Reset sequence
SELECT setval('menu_items_id_seq', (SELECT max(id) FROM menu_items));

-- 2. Generate 500 orders
INSERT INTO orders (room_id, status, total_amount, idempotency_key, created_at)
SELECT 
    1 + floor(random() * 3)::int,
    (ARRAY['pending','confirmed','preparing','delivered','cancelled'])[floor(random() * 5) + 1],
    (random() * 100 + 10)::numeric(10,2),
    gen_random_uuid()::text,
    NOW() - (random() * 90 * interval '1 day')
FROM generate_series(1, 500);

-- 3. Generate order_items (each order gets 1-5 unique random items)
WITH order_ids AS (SELECT id FROM orders)
INSERT INTO order_items (order_id, menu_item_id, quantity)
SELECT 
    o.id,
    mi.id,
    1 + floor(random() * 3)::int
FROM order_ids o
CROSS JOIN LATERAL (
    SELECT id FROM menu_items
    ORDER BY random()
    LIMIT 1 + floor(random() * 5)::int
) mi
ON CONFLICT (order_id, menu_item_id) DO NOTHING;

-- 4. Generate 500 ratings (only for existing menu items)
INSERT INTO ratings (menu_item_id, user_name, rating, comment, created_at)
SELECT 
    (SELECT id FROM menu_items ORDER BY random() LIMIT 1),
    'User_' || (1 + floor(random() * 200))::int,
    1 + floor(random() * 5)::int,
    (ARRAY['Amazing!','Very good','Average','Could be better','Not satisfied'])[1 + floor(random() * 5)],
    NOW() - (random() * 60 * interval '1 day')
FROM generate_series(1, 500);