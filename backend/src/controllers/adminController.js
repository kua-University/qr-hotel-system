const pool = require('../config/db');
const bcrypt = require('bcrypt');

exports.getAllOrders = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT o.*, r.room_number,
             json_agg(json_build_object('name', mi.name, 'quantity', oi.quantity, 'price', mi.price)) as items
      FROM orders o
      JOIN rooms r ON o.room_id = r.id
      JOIN order_items oi ON o.id = oi.order_id
      JOIN menu_items mi ON oi.menu_item_id = mi.id
      GROUP BY o.id, r.room_number
      ORDER BY o.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    await pool.query('UPDATE orders SET status = $1 WHERE id = $2', [status, id]);
    res.json({ message: 'Order updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createMenuItem = async (req, res) => {
  const { name, description, price, category, image_url } = req.body;
  try {
    await pool.query(
      'INSERT INTO menu_items (name, description, price, category, image_url, is_available) VALUES ($1, $2, $3, $4, $5, true)',
      [name, description, price, category, image_url]
    );
    res.status(201).json({ message: 'Menu item created' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateMenuItem = async (req, res) => {
  const { id } = req.params;
  const { name, description, price, category, image_url, is_available } = req.body;
  try {
    await pool.query(
      'UPDATE menu_items SET name = $1, description = $2, price = $3, category = $4, image_url = $5, is_available = $6 WHERE id = $7',
      [name, description, price, category, image_url, is_available, id]
    );
    res.json({ message: 'Menu item updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteMenuItem = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM menu_items WHERE id = $1', [id]);
    res.json({ message: 'Menu item deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getRoomRequests = async (req, res) => {
  res.json([]);
};

exports.createRoomRequest = async (req, res) => {
  const { roomId, requestType, message } = req.body;
  res.status(201).json({ message: 'Room request created' });
};

exports.getAnalytics = async (req, res) => {
  try {
    // 1. Daily sales (for line chart with time range)
    const sales = await pool.query(`
      SELECT 
        DATE_TRUNC('day', created_at) as period,
        SUM(total_amount) as total
      FROM orders
      GROUP BY period
      ORDER BY period DESC
      LIMIT 365
    `);
    
    // 2. Category sales (pie chart)
    const categorySales = await pool.query(`
      SELECT mi.category, SUM(oi.quantity * mi.price) as total
      FROM order_items oi
      JOIN menu_items mi ON oi.menu_item_id = mi.id
      GROUP BY mi.category
    `);
    
    // 3. Recent comments with ratings
    const comments = await pool.query(`
      SELECT r.*, mi.name as menu_name
      FROM ratings r
      JOIN menu_items mi ON r.menu_item_id = mi.id
      ORDER BY r.created_at DESC
      LIMIT 50
    `);
    
    // 4. Rating distribution (1‑5 stars)
    const ratingDist = await pool.query(`
      SELECT rating, COUNT(*) as count
      FROM ratings
      GROUP BY rating
      ORDER BY rating
    `);
    
    // 5. Menu items with average rating (for rating bar charts per category)
    const menuItemsWithRatings = await pool.query(`
      SELECT mi.id, mi.name, mi.category, COALESCE(AVG(r.rating), 0) as avg_rating, COUNT(r.id) as rating_count
      FROM menu_items mi
      LEFT JOIN ratings r ON mi.id = r.menu_item_id
      GROUP BY mi.id
      ORDER BY mi.category, avg_rating DESC
    `);
    
    // 6. Weekday category order counts (for three bar charts: Foods, Drinks, Specials)
    const weekdayCategory = await pool.query(`
      SELECT 
        EXTRACT(DOW FROM o.created_at) as dow,
        mi.category,
        COUNT(*) as order_count
      FROM orders o
      JOIN order_items oi ON o.id = oi.order_id
      JOIN menu_items mi ON oi.menu_item_id = mi.id
      GROUP BY dow, mi.category
      ORDER BY dow, mi.category
    `);
    
    // Transform weekdayCategory into three separate arrays for frontend
    const weekdayMap = { Foods: [], Drinks: [], Specials: [] };
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    for (let i = 0; i <= 6; i++) {
      weekdayMap.Foods.push({ day: dayNames[i], orders: 0 });
      weekdayMap.Drinks.push({ day: dayNames[i], orders: 0 });
      weekdayMap.Specials.push({ day: dayNames[i], orders: 0 });
    }
    for (const row of weekdayCategory.rows) {
      const idx = row.dow;
      const category = row.category;
      if (weekdayMap[category] && idx >= 0 && idx <= 6) {
        weekdayMap[category][idx].orders = parseInt(row.order_count, 10);
      }
    }
    
    res.json({
      sales: sales.rows,
      categorySales: categorySales.rows,
      comments: comments.rows,
      ratingDistribution: ratingDist.rows,
      menuItemsWithRatings: menuItemsWithRatings.rows,
      weekdayCategoryData: {
        foods: weekdayMap.Foods,
        drinks: weekdayMap.Drinks,
        specials: weekdayMap.Specials
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
};

// Staff management
exports.getStaff = async (req, res) => {
  try {
    const result = await pool.query('SELECT id, username, role FROM admins ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createStaff = async (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password || !role) {
    return res.status(400).json({ message: 'Missing fields' });
  }
  if (!['admin', 'chef', 'waiter'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }
  const hash = await bcrypt.hash(password, 10);
  try {
    await pool.query(
      'INSERT INTO admins (username, password_hash, role) VALUES ($1, $2, $3)',
      [username, hash, role]
    );
    res.status(201).json({ message: 'Staff created' });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ message: 'Username exists' });
    res.status(500).json({ message: err.message });
  }
};

exports.updateStaffRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  if (!['admin', 'chef', 'waiter'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }
  try {
    await pool.query('UPDATE admins SET role = $1 WHERE id = $2', [role, id]);
    res.json({ message: 'Role updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.deleteStaff = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM admins WHERE id = $1', [id]);
    res.json({ message: 'Staff deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.toggleMenuItemAvailability = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query(
      'UPDATE menu_items SET is_available = NOT is_available WHERE id = $1',
      [id]
    );
    res.json({ message: 'Toggled' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};