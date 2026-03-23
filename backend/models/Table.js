const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  number: { type: String, required: true },
  status: { type: String, enum: ['Available', 'Occupied', 'Billing', 'Cleaning', 'Reserved'], default: 'Available' },
  activeOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Table', tableSchema);
