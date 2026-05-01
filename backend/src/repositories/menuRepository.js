const pool = require('../config/db');

class MenuRepository {
  async getAllItems() {
    const result = await pool.query(
      `SELECT * FROM menu_items WHERE is_available = true ORDER BY category, name`
    );
    return result.rows;
  }

  async getFoodsBySubcategory(subcategory) {
    let query = `SELECT * FROM menu_items WHERE category = 'Foods' AND is_available = true`;
    if (subcategory === 'High Rated') {
      // High rated will be handled in service with rating join
      query = `SELECT mi.*, COALESCE(AVG(r.rating), 0) as avg_rating
               FROM menu_items mi
               LEFT JOIN ratings r ON mi.id = r.menu_item_id
               WHERE mi.category = 'Foods' AND mi.is_available = true
               GROUP BY mi.id
               HAVING AVG(r.rating) >= 4 OR (AVG(r.rating) IS NULL AND FALSE)`;
    } else {
      const tagMap = {
        Breakfast: 'breakfast',
        Lunch: 'lunch',
        Dinner: 'dinner',
        'Fast Food': 'fast_food'
      };
      const tag = tagMap[subcategory];
      if (tag) {
        query = `SELECT * FROM menu_items WHERE category = 'Foods' AND is_available = true AND $1 = ANY(tags)`;
        const result = await pool.query(query, [tag]);
        return result.rows;
      }
    }
    const result = await pool.query(query);
    return result.rows;
  }

  async getDrinksBySubcategory(subcategory) {
    const tagMap = {
      Soft: 'soft',
      Alcohol: 'alcohol',
      'Hot Brews': 'hot_brews',
      Juice: 'juice',
      Water: 'water'
    };
    const tag = tagMap[subcategory];
    if (!tag) return [];
    const result = await pool.query(
      `SELECT * FROM menu_items WHERE category = 'Drinks' AND is_available = true AND $1 = ANY(tags)`,
      [tag]
    );
    return result.rows;
  }

  async getBestFoodCollection() {
    const result = await pool.query(
      `SELECT * FROM menu_items WHERE category = 'Specials' AND is_best_food_collection = true AND is_available = true`
    );
    return result.rows;
  }

  async getSpecialtyDrinks() {
    const result = await pool.query(
      `SELECT * FROM menu_items WHERE category = 'Specials' AND is_specialty_drink = true AND is_available = true`
    );
    return result.rows;
  }
}

module.exports = new MenuRepository();