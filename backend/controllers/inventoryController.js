const Ingredient = require('../models/Ingredient');
const Supplier = require('../models/Supplier');
const InventoryLog = require('../models/InventoryLog');

// @desc    Get all ingredients
// @route   GET /api/inventory/ingredients
const getIngredients = async (req, res) => {
  try {
    const ingredients = await Ingredient.find({ businessId: req.user.businessId }).populate('supplierId', 'name');
    res.json(ingredients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add new ingredient
// @route   POST /api/inventory/ingredients
const addIngredient = async (req, res) => {
  const { name, currentStock, unit, minStockLevel, supplierId } = req.body;
  try {
    const ingredient = await Ingredient.create({
      name,
      currentStock,
      unit,
      minStockLevel,
      supplierId,
      businessId: req.user.businessId
    });
    res.status(201).json(ingredient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update ingredient (stock refill)
// @route   PUT /api/inventory/ingredients/:id/stock
const updateStock = async (req, res) => {
  const { quantity, actionType, reason } = req.body;
  try {
    const ingredient = await Ingredient.findById(req.params.id);
    if (!ingredient) return res.status(404).json({ message: 'Ingredient not found' });

    ingredient.currentStock += quantity;
    await ingredient.save();

    // Log the change
    await InventoryLog.create({
      ingredientId: ingredient._id,
      actionType,
      quantityChange: quantity,
      reason,
      businessId: req.user.businessId
    });

    res.json(ingredient);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all suppliers
// @route   GET /api/inventory/suppliers
const getSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.find({ businessId: req.user.businessId });
    res.json(suppliers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add supplier
// @route   POST /api/inventory/suppliers
const addSupplier = async (req, res) => {
  const { name, contact, address } = req.body;
  try {
    const supplier = await Supplier.create({
      name,
      contact,
      address,
      businessId: req.user.businessId
    });
    res.status(201).json(supplier);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get inventory history logs
// @route   GET /api/inventory/history
const getHistory = async (req, res) => {
  try {
    const logs = await InventoryLog.find({ businessId: req.user.businessId })
      .populate('ingredientId', 'name unit')
      .sort({ createdAt: -1 });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getIngredients,
  addIngredient,
  updateStock,
  getSuppliers,
  addSupplier,
  getHistory
};
