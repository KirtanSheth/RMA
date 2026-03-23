const mongoose = require('mongoose');

const kitchenTicketSchema = new mongoose.Schema({
  orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table' },
  stayId: { type: mongoose.Schema.Types.ObjectId, ref: 'Stay' },
  items: [{
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    notes: { type: String },
    status: { type: String, enum: ['Pending', 'Cooking', 'Ready', 'Completed', 'Served'], default: 'Pending' }
  }],
  status: { type: String, enum: ['Pending', 'Cooking', 'Ready', 'Completed', 'Served'], default: 'Pending' },
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true }
}, { timestamps: true });

module.exports = mongoose.model('KitchenTicket', kitchenTicketSchema);
