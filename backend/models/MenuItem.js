const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true }, // Starters, Main Course, Drinks, etc.
  price: { type: Number, required: true },
  image: { type: String },
  isAvailable: { type: Boolean, default: true },
  modifiers: [{ type: String }],
  // A recipe maps ingredients needed to create 1 unit of this menu item
  recipe: [{
    ingredientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ingredient' },
    quantityRequired: { type: Number, required: true }
  }],
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true }
}, { timestamps: true });

module.exports = mongoose.model('MenuItem', menuItemSchema);
