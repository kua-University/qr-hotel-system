const pool = require('../config/db');

class OrderRepository {
  async createOrder(roomId, items, idempotencyKey, totalAmount) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const orderRes = await client.query(
        `INSERT INTO orders (room_id, idempotency_key, total_amount, status)
         VALUES ($1, $2, $3, 'pending') RETURNING id`,
        [roomId, idempotencyKey, totalAmount]
      );
      const orderId = orderRes.rows[0].id;
      for (const item of items) {
        await client.query(
          `INSERT INTO order_items (order_id, menu_item_id, quantity)
           VALUES ($1, $2, $3)`,
          [orderId, item.id, item.quantity]
        );
      }
      await client.query('COMMIT');
      return { orderId };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async findOrderByIdempotencyKey(key) {
    const result = await pool.query('SELECT id FROM orders WHERE idempotency_key = $1', [key]);
    return result.rows[0];
  }
}

module.exports = new OrderRepository();