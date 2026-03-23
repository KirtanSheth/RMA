const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: true },
  type: { type: String, enum: ['Single', 'Double', 'Deluxe', 'Suite'], required: true },
  floor: { type: Number, required: true },
  pricePerNight: { type: Number, required: true },
  status: { 
    type: String, 
    enum: ['Available', 'Reserved', 'Occupied', 'Cleaning', 'Maintenance'], 
    default: 'Available' 
  },
  description: { type: String },
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Room', roomSchema);
