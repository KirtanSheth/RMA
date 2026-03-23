const Table = require('../models/Table');

// Get all tables for a business
const getTables = async (req, res) => {
  try {
    const tables = await Table.find({ businessId: req.user.businessId }).populate('activeOrderId');
    res.json(tables);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create tables (Utility for initial setup)
const createTables = async (req, res) => {
  try {
    const { count } = req.body;
    const tables = [];
    for (let i = 1; i <= count; i++) {
      tables.push({ number: i.toString(), businessId: req.user.businessId });
    }
    await Table.insertMany(tables);
    res.status(201).json({ message: `${count} tables created` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTables, createTables };
