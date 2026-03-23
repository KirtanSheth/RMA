const mongoose = require('mongoose');

const staySchema = new mongoose.Schema({
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  guestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Guest', required: true },
  checkInTime: { type: Date, required: true, default: Date.now },
  expectedCheckOut: { type: Date },
  checkOutTime: { type: Date },
  status: { type: String, enum: ['Active', 'Completed'], default: 'Active' },
  billTotal: { type: Number, default: 0 },
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Stay', staySchema);
