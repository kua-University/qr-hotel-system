const express = require('express');
const {
  getMenu,
  getFoodsBySubcategory,
  getDrinksBySubcategory,
  getBestFoodCollection,
  getSpecialtyDrinks
} = require('../controllers/menuController');
const router = express.Router();

router.get('/', getMenu);
router.get('/foods/subcategory/:subcategory', getFoodsBySubcategory);
router.get('/drinks/subcategory/:subcategory', getDrinksBySubcategory);
router.get('/specials/best-food', getBestFoodCollection);
router.get('/specials/drinks', getSpecialtyDrinks);

module.exports = router;