const menuRepository = require('../repositories/menuRepository');

class MenuService {
  async getMenu() {
    return await menuRepository.getAllItems();
  }
}

module.exports = new MenuService();