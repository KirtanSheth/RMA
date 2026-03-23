const express = require('express');
const router = express.Router();
const { sendToKitchen, completePayment, getOrderById, getOrdersByStayId } = require('../controllers/orderController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/kitchen', protect, sendToKitchen);
router.post('/pay', protect, completePayment);
router.get('/stay/:stayId', protect, getOrdersByStayId);
router.get('/:id', protect, getOrderById);

module.exports = router;
