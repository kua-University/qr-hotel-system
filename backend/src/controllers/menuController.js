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