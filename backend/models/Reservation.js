const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema({
  guestId: { type: mongoose.Schema.Types.ObjectId, ref: 'Guest', required: true },
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  checkInDate: { type: Date, required: true },
  checkOutDate: { type: Date, required: true },
  numberOfGuests: { type: Number, default: 1 },
  status: { 
    type: String, 
    enum: ['Confirmed', 'Cancelled', 'Checked-In'], 
    default: 'Confirmed' 
  },
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Reservation', reservationSchema);
