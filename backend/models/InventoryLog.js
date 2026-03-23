const mongoose = require('mongoose');

const inventoryLogSchema = new mongoose.Schema({
  ingredientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ingredient', required: true },
  actionType: { type: String, enum: ['Order', 'Refill', 'Manual', 'Waste'], required: true },
  quantityChange: { type: Number, required: true }, // Can be negative for deduction, positive for refill
  reason: { type: String },
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true }
}, { timestamps: true });

module.exports = mongoose.model('InventoryLog', inventoryLogSchema);
