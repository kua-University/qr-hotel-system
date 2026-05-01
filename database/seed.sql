TRUNCATE rooms, menu_items, admins, ratings RESTART IDENTITY CASCADE;

INSERT INTO rooms (room_number) VALUES ('101'), ('102'), ('103');

-- Foods (with tags)
INSERT INTO menu_items (name, description, price, category, image_url, tags, is_best_food_collection, is_specialty_drink) VALUES
('Margherita Pizza', 'Classic cheese and tomato', 12.99, 'Foods', 'https://picsum.photos/id/106/300/200', ARRAY['lunch', 'dinner', 'fast_food'], false, false),
('Spaghetti Carbonara', 'Creamy egg and bacon sauce', 14.99, 'Foods', 'https://picsum.photos/id/127/300/200', ARRAY['lunch', 'dinner'], false, false),
('Grilled Chicken', 'Juicy chicken breast with herbs', 16.99, 'Foods', 'https://picsum.photos/id/128/300/200', ARRAY['lunch', 'dinner', 'best'], true, false);

-- Drinks (updated tags for subcategories)
INSERT INTO menu_items (name, description, price, category, image_url, tags, is_best_food_collection, is_specialty_drink) VALUES
('Sparkling Water', '500ml bottle', 2.50, 'Drinks', 'https://picsum.photos/id/12/300/200', ARRAY['breakfast', 'lunch', 'dinner', 'water'], false, true),
('Fresh Orange Juice', 'Cold-pressed', 4.99, 'Drinks', 'https://picsum.photos/id/13/300/200', ARRAY['breakfast', 'juice'], false, true),
('Cappuccino', 'Rich espresso with foam', 3.99, 'Drinks', 'https://picsum.photos/id/14/300/200', ARRAY['breakfast', 'hot_brews'], false, true),
('Coca Cola', 'Refreshing soda', 2.99, 'Drinks', 'https://picsum.photos/id/12/300/200', ARRAY['soft'], false, false),
('Classic Mojito', 'Rum cocktail with mint', 8.99, 'Drinks', 'https://picsum.photos/id/12/300/200', ARRAY['alcohol'], false, false);

-- Specials (Desserts)
INSERT INTO menu_items (name, description, price, category, image_url, tags, is_best_food_collection, is_specialty_drink) VALUES
('Tiramisu', 'Coffee-flavored dessert', 6.99, 'Specials', 'https://picsum.photos/id/15/300/200', ARRAY['dinner', 'best'], true, false),
('Chocolate Lava Cake', 'Warm chocolate with molten center', 7.99, 'Specials', 'https://picsum.photos/id/16/300/200', ARRAY['dinner', 'best'], true, false);

-- Ratings
INSERT INTO ratings (menu_item_id, user_name, rating, comment) VALUES
(1, 'John Doe', 5, 'Best pizza ever!'),
(1, 'Jane Smith', 4, 'Great but a bit salty'),
(2, 'Alice', 5, 'Perfect carbonara'),
(4, 'Bob', 3, 'Sparkling is just water'),
(7, 'Emma', 5, 'Tiramisu heaven!');

-- Admins (password: admin123)
INSERT INTO admins (username, password_hash, role) VALUES 
('admin', crypt('admin123', gen_salt('bf')), 'admin'),
('chef', crypt('admin123', gen_salt('bf')), 'chef'),
('waiter', crypt('admin123', gen_salt('bf')), 'waiter');