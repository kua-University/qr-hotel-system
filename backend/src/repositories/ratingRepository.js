const pool = require('../config/db');

class RatingRepository {
  async getAverageRatingByMenuItem(menuItemId) {
    const result = await pool.query(
      'SELECT AVG(rating)::float as avg, COUNT(*) as count FROM ratings WHERE menu_item_id = $1',
      [menuItemId]
    );
    return { avg: result.rows[0].avg || 0, count: parseInt(result.rows[0].count) };
  }

  async getRatingsByMenuItem(menuItemId, limit = 10) {
    const result = await pool.query(
      'SELECT * FROM ratings WHERE menu_item_id = $1 ORDER BY created_at DESC LIMIT $2',
      [menuItemId, limit]
    );
    return result.rows;
  }

  async addRating(menuItemId, userName, rating, comment) {
    const result = await pool.query(
      'INSERT INTO ratings (menu_item_id, user_name, rating, comment) VALUES ($1, $2, $3, $4) RETURNING *',
      [menuItemId, userName, rating, comment]
    );
    return result.rows[0];
  }
}

module.exports = new RatingRepository();