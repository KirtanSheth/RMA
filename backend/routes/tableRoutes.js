const express = require('express');
const router = express.Router();
const { getTables, createTables } = require('../controllers/tableController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getTables).post(protect, createTables);

module.exports = router;
