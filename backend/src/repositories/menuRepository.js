const pool = require('../config/db');

class MenuRepository {
  async getAllItems() {
    const result = await pool.query('SELECT * FROM menu_items WHERE is_available = true ORDER BY category, name');
    return result.rows;
  }
}

module.exports = new MenuRepository();