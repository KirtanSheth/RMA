const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table' },
  amount: { type: Number, required: true },
  method: { type: String, enum: ['Cash', 'Card', 'UPI', 'Split'], required: true },
  splitDetails: [{
    method: { type: String, enum: ['Cash', 'Card', 'UPI'] },
    amount: { type: Number }
  }],
  status: { type: String, enum: ['Completed', 'Failed', 'Refunded'], default: 'Completed' },
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
