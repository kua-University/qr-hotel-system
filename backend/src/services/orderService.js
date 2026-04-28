const orderRepository = require('../repositories/orderRepository');
const pool = require('../config/db');

class OrderService {
  async placeOrder(roomId, items, idempotencyKey) {
    const existing = await orderRepository.findOrderByIdempotencyKey(idempotencyKey);
    if (existing) {
      return { orderId: existing.id, alreadyProcessed: true };
    }
    let total = 0;
    for (const item of items) {
      const result = await pool.query('SELECT price FROM menu_items WHERE id = $1', [item.id]);
      if (result.rows.length === 0) throw new Error(`Menu item ${item.id} not found`);
      total += parseFloat(result.rows[0].price) * item.quantity;
    }
    const { orderId } = await orderRepository.createOrder(roomId, items, idempotencyKey, total);
    return { orderId };
  }
}

module.exports = new OrderService();