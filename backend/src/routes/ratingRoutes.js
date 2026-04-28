const express = require('express');
const { getMenuItemRating, getMenuItemComments, addRating } = require('../controllers/ratingController');
const router = express.Router();

router.get('/:menuItemId/rating', getMenuItemRating);
router.get('/:menuItemId/comments', getMenuItemComments);
router.post('/:menuItemId/rating', addRating);

module.exports = router;