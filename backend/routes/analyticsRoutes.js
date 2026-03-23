const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
  getOverview,
  getRestaurantAnalytics,
  getHotelAnalytics,
  getInventoryAnalytics
} = require('../controllers/analyticsController');

router.get('/overview', protect, getOverview);
router.get('/restaurant', protect, getRestaurantAnalytics);
router.get('/hotel', protect, getHotelAnalytics);
router.get('/inventory', protect, getInventoryAnalytics);

module.exports = router;
