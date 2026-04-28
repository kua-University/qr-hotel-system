const ratingRepository = require('../repositories/ratingRepository');

class RatingService {
  async getMenuItemRating(menuItemId) {
    return await ratingRepository.getAverageRatingByMenuItem(menuItemId);
  }

  async getMenuItemComments(menuItemId, limit = 10) {
    return await ratingRepository.getRatingsByMenuItem(menuItemId, limit);
  }

  async addRating(menuItemId, userName, rating, comment) {
    if (rating < 1 || rating > 5) throw new Error('Rating must be between 1 and 5');
    return await ratingRepository.addRating(menuItemId, userName, rating, comment);
  }
}

module.exports = new RatingService();