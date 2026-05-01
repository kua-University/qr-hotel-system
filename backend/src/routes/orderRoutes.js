const express = require('express');
const { placeOrder, getOrderStatus } = require('../controllers/orderController');
const router = express.Router();

router.post('/', placeOrder);
router.get('/status', getOrderStatus); 

module.exports = router;