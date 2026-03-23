const express = require('express');
const router = express.Router();
const { getMenu, seedMenu } = require('../controllers/menuController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getMenu).post(protect, seedMenu);

module.exports = router;
