const menuRepository = require('../repositories/menuRepository');
const ratingRepository = require('../repositories/ratingRepository');

class MenuService {
  async getMenu() {
    return await menuRepository.getAllItems();
  }

  async getFoodsBySubcategory(subcategory) {
    let items = await menuRepository.getFoodsBySubcategory(subcategory);
    if (subcategory === 'High Rated') {
      // Re‑filter to ensure rating >=4 (since SQL might not handle nulls perfectly)
      const itemsWithRatings = await Promise.all(items.map(async item => {
        const rating = await ratingRepository.getAverageRatingByMenuItem(item.id);
        return { ...item, avg_rating: rating.avg };
      }));
      items = itemsWithRatings.filter(item => item.avg_rating >= 4);
    }
    return items;
  }

  async getDrinksBySubcategory(subcategory) {
    return await menuRepository.getDrinksBySubcategory(subcategory);
  }

  async getBestFoodCollection() {
    return await menuRepository.getBestFoodCollection();
  }

  async getSpecialtyDrinks() {
    return await menuRepository.getSpecialtyDrinks();
  }
}

module.exports = new MenuService();