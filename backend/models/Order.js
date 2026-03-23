const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true },
  notes: { type: String },
  kitchenStatus: { type: String, enum: ['Pending', 'Preparing', 'Ready'], default: 'Pending' }
});

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, required: true },
  tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table' }, // Optional for hotel room service
  stayId: { type: mongoose.Schema.Types.ObjectId, ref: 'Stay' },   // Links to hotel stay session
  items: [orderItemSchema],
  subtotal: { type: Number, required: true },
  tax: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  total: { type: Number, required: true },
  paymentMethod: { type: String, enum: ['Cash', 'Card', 'UPI', 'Split', 'Pending', 'Room Bill'], default: 'Pending' },
  status: { type: String, enum: ['Taking Order', 'Preparing', 'Ready', 'Completed', 'Cancelled', 'On Hold'], default: 'Taking Order' },
  staffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
