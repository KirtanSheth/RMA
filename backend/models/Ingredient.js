const mongoose = require('mongoose');

const ingredientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  currentStock: { type: Number, required: true, default: 0 },
  unit: { type: String, required: true }, // e.g. kg, g, ml, pcs
  minStockLevel: { type: Number, required: true, default: 0 },
  supplierId: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier' },
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Ingredient', ingredientSchema);
