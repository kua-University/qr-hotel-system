TRUNCATE rooms, menu_items, admins, ratings RESTART IDENTITY CASCADE;

INSERT INTO rooms (room_number) VALUES ('101'), ('102'), ('103');

-- Foods (with tags)
INSERT INTO menu_items (name, description, price, category, image_url, tags) VALUES
('Margherita Pizza', 'Classic cheese and tomato', 12.99, 'Foods', 'https://picsum.photos/id/106/300/200', ARRAY['lunch', 'dinner', 'fast_food']),
('Spaghetti Carbonara', 'Creamy egg and bacon sauce', 14.99, 'Foods', 'https://picsum.photos/id/127/300/200', ARRAY['lunch', 'dinner']),
('Grilled Chicken', 'Juicy chicken breast with herbs', 16.99, 'Foods', 'https://picsum.photos/id/128/300/200', ARRAY['lunch', 'dinner', 'best']);

-- Drinks
INSERT INTO menu_items (name, description, price, category, image_url, tags) VALUES
('Sparkling Water', '500ml bottle', 2.50, 'Drinks', 'https://picsum.photos/id/12/300/200', ARRAY['breakfast', 'lunch', 'dinner']),
('Fresh Orange Juice', 'Cold-pressed', 4.99, 'Drinks', 'https://picsum.photos/id/13/300/200', ARRAY['breakfast']),
('Cappuccino', 'Rich espresso with foam', 3.99, 'Drinks', 'https://picsum.photos/id/14/300/200', ARRAY['breakfast']);

-- Specials (Desserts)
INSERT INTO menu_items (name, description, price, category, image_url, tags) VALUES
('Tiramisu', 'Coffee-flavored dessert', 6.99, 'Specials', 'https://picsum.photos/id/15/300/200', ARRAY['dinner', 'best']),
('Chocolate Lava Cake', 'Warm chocolate with molten center', 7.99, 'Specials', 'https://picsum.photos/id/16/300/200', ARRAY['dinner', 'best']);

-- Ratings
INSERT INTO ratings (menu_item_id, user_name, rating, comment) VALUES
(1, 'John Doe', 5, 'Best pizza ever!'),
(1, 'Jane Smith', 4, 'Great but a bit salty'),
(2, 'Alice', 5, 'Perfect carbonara'),
(4, 'Bob', 3, 'Sparkling is just water'),
(7, 'Emma', 5, 'Tiramisu heaven!');

-- Admins with different roles (password: admin123 for all)
INSERT INTO admins (username, password_hash, role) VALUES 
('admin', '$2b$10$N9qo8uLOickgx2ZMRZoMy.MrkJT8V7YcXk5ZhE5qj5LgX3gQ5eGZe', 'admin'),
('chef', '$2b$10$N9qo8uLOickgx2ZMRZoMy.MrkJT8V7YcXk5ZhE5qj5LgX3gQ5eGZe', 'chef'),
('waiter', '$2b$10$N9qo8uLOickgx2ZMRZoMy.MrkJT8V7YcXk5ZhE5qj5LgX3gQ5eGZe', 'waiter');