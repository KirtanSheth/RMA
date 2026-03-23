const express = require('express');
const router = express.Router();
const {
  getIngredients,
  addIngredient,
  updateStock,
  getSuppliers,
  addSupplier,
  getHistory
} = require('../controllers/inventoryController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/ingredients', protect, getIngredients);
router.post('/ingredients', protect, addIngredient);
router.put('/ingredients/:id/stock', protect, updateStock);
router.get('/suppliers', protect, getSuppliers);
router.post('/suppliers', protect, addSupplier);
router.get('/history', protect, getHistory);

module.exports = router;
