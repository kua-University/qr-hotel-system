const menuService = require('../services/menuService');

exports.getMenu = async (req, res) => {
  try {
    const menu = await menuService.getMenu();
    res.json({ success: true, data: menu });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

exports.getFoodsBySubcategory = async (req, res) => {
  const { subcategory } = req.params;
  try {
    const items = await menuService.getFoodsBySubcategory(subcategory);
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getDrinksBySubcategory = async (req, res) => {
  const { subcategory } = req.params;
  try {
    const items = await menuService.getDrinksBySubcategory(subcategory);
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getBestFoodCollection = async (req, res) => {
  try {
    const items = await menuService.getBestFoodCollection();
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getSpecialtyDrinks = async (req, res) => {
  try {
    const items = await menuService.getSpecialtyDrinks();
    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};