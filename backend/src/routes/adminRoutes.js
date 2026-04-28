const express = require('express');
const auth = require('../middlewares/auth');
const {
  getAllOrders, updateOrderStatus, createMenuItem,
  updateMenuItem, deleteMenuItem, getRoomRequests, createRoomRequest
} = require('../controllers/adminController');
const router = express.Router();

router.use(auth);
router.get('/orders', getAllOrders);
router.put('/orders/:id', updateOrderStatus);
router.post('/menu', createMenuItem);
router.put('/menu/:id', updateMenuItem);
router.delete('/menu/:id', deleteMenuItem);
router.get('/room-requests', getRoomRequests);
router.post('/room-requests', createRoomRequest);

module.exports = router;