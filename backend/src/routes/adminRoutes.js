const express = require('express');
const auth = require('../middlewares/auth');
const authRole = require('../middlewares/authRole');
const {
  getAllOrders, updateOrderStatus, createMenuItem,
  updateMenuItem, deleteMenuItem, getRoomRequests, createRoomRequest,
  getAnalytics, getStaff, createStaff, updateStaffRole, deleteStaff,
  toggleMenuItemAvailability
} = require('../controllers/adminController');
const router = express.Router();

router.use(auth);

// Admin only (full access)
router.get('/orders', authRole(['admin']), getAllOrders);
router.put('/orders/:id', authRole(['admin', 'chef', 'waiter']), updateOrderStatus); // chef/waiter can update status
router.post('/menu', authRole(['admin']), createMenuItem);
router.put('/menu/:id', authRole(['admin']), updateMenuItem);
router.delete('/menu/:id', authRole(['admin']), deleteMenuItem);
router.patch('/menu/:id/toggle', authRole(['admin']), toggleMenuItemAvailability);
router.get('/room-requests', authRole(['admin']), getRoomRequests);
router.post('/room-requests', authRole(['admin', 'waiter']), createRoomRequest);
router.get('/analytics', authRole(['admin']), getAnalytics);
router.get('/staff', authRole(['admin']), getStaff);
router.post('/staff', authRole(['admin']), createStaff);
router.put('/staff/:id', authRole(['admin']), updateStaffRole);
router.delete('/staff/:id', authRole(['admin']), deleteStaff);

module.exports = router;