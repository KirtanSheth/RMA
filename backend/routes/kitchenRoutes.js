const express = require('express');
const router = express.Router();
const { getTickets, updateTicketStatus } = require('../controllers/kitchenController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/tickets', protect, getTickets);
router.put('/tickets/status', protect, updateTicketStatus);

module.exports = router;
