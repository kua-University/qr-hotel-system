const pool = require('../config/db');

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
    // Sales by period (daily, weekly, monthly, yearly)
    const sales = await pool.query(`
      SELECT 
        DATE_TRUNC('day', created_at) as period,
        SUM(total_amount) as total
      FROM orders
      GROUP BY period
      ORDER BY period DESC
      LIMIT 30
    `);
    
    // Category breakdown
    const categorySales = await pool.query(`
      SELECT mi.category, SUM(oi.quantity * mi.price) as total
      FROM order_items oi
      JOIN menu_items mi ON oi.menu_item_id = mi.id
      GROUP BY mi.category
    `);
    
    // Recent comments with ratings
    const comments = await pool.query(`
      SELECT r.*, mi.name as menu_name
      FROM ratings r
      JOIN menu_items mi ON r.menu_item_id = mi.id
      ORDER BY r.created_at DESC
      LIMIT 50
    `);
    
    // Rating distribution
    const ratingDist = await pool.query(`
      SELECT rating, COUNT(*) as count
      FROM ratings
      GROUP BY rating
      ORDER BY rating
    `);
    
    res.json({
      sales: sales.rows,
      categorySales: categorySales.rows,
      comments: comments.rows,
      ratingDistribution: ratingDist.rows
    });
  } catch (err) {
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
  const bcrypt = require('bcrypt');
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