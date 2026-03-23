const mongoose = require('mongoose');

const guestSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  idProof: { type: String }, // e.g. Passport, National ID Number
  visitHistory: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Stay' }],
  preferences: { type: String },
  businessId: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Guest', guestSchema);
