const ratingService = require('../services/ratingService');

exports.getMenuItemRating = async (req, res) => {
  const { menuItemId } = req.params;
  try {
    const rating = await ratingService.getMenuItemRating(menuItemId);
    res.json(rating);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMenuItemComments = async (req, res) => {
  const { menuItemId } = req.params;
  try {
    const comments = await ratingService.getMenuItemComments(menuItemId);
    res.json(comments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addRating = async (req, res) => {
  const { menuItemId } = req.params;
  const { userName, rating, comment } = req.body;
  try {
    const result = await ratingService.addRating(menuItemId, userName, rating, comment);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};