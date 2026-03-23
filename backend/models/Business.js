const mongoose = require('mongoose');

const businessSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['restaurant', 'hotel', 'both'], required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  address: { type: String },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Business', businessSchema);
