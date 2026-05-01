const orderService = require('../services/orderService');
const pool = require('../config/db');

exports.placeOrder = async (req, res) => {
  const { roomId, items, idempotencyKey } = req.body;
  if (!roomId || !items || !items.length || !idempotencyKey) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }
  try {
    const result = await orderService.placeOrder(roomId, items, idempotencyKey);
    res.status(201).json({ success: true, orderId: result.orderId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Order placement failed' });
  }
};

exports.getOrderStatus = async (req, res) => {
  const { orderId, roomId } = req.query;
  if (!orderId || !roomId) {
    return res.status(400).json({ message: 'orderId and roomId required' });
  }
  try {
    const result = await pool.query(
      `SELECT o.id, o.status, o.total_amount, o.created_at, r.room_number
       FROM orders o
       JOIN rooms r ON o.room_id = r.id
       WHERE o.id = $1 AND r.room_number = $2`,
      [orderId, roomId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Order not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};