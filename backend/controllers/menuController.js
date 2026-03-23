const MenuItem = require('../models/MenuItem');

// Get all menu items for business
const getMenu = async (req, res) => {
  try {
    const menu = await MenuItem.find({ businessId: req.user.businessId, isAvailable: true });
    res.json(menu);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Seed initial menu (Development utility)
const seedMenu = async (req, res) => {
  try {
    const sampleItems = [
      { name: 'Garlic Bread', category: 'Starters', price: 4.5, businessId: req.user.businessId },
      { name: 'Spring Rolls', category: 'Starters', price: 5.0, businessId: req.user.businessId },
      { name: 'Grilled Salmon', category: 'Main Course', price: 18.5, businessId: req.user.businessId },
      { name: 'Margherita Pizza', category: 'Main Course', price: 12.0, businessId: req.user.businessId },
      { name: 'Coca Cola', category: 'Drinks', price: 2.5, businessId: req.user.businessId }
    ];
    await MenuItem.insertMany(sampleItems);
    res.status(201).json({ message: 'Menu seeded' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getMenu, seedMenu };
