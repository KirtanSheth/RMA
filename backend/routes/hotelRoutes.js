const express = require('express');
const router = express.Router();
const { getRooms, createReservation, checkIn, getBilling, completeCheckout, getActiveStayByRoom, getReservations, updateRoomStatus } = require('../controllers/hotelController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/rooms', protect, getRooms);
router.get('/rooms/:roomId/stay', protect, getActiveStayByRoom);
router.get('/reservations', protect, getReservations);
router.post('/reservations', protect, createReservation);
router.post('/checkin', protect, checkIn);
router.get('/billing/:stayId', protect, getBilling);
router.post('/checkout', protect, completeCheckout);
router.put('/rooms/:id/status', protect, updateRoomStatus);

module.exports = router;
