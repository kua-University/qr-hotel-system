const orderService = require('../services/orderService');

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