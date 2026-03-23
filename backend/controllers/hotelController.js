const Room = require('../models/Room');
const Guest = require('../models/Guest');
const Reservation = require('../models/Reservation');
const Stay = require('../models/Stay');
const Order = require('../models/Order');

// @desc    Get all rooms
// @route   GET /api/hotel/rooms
const getRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ businessId: req.user.businessId });
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a reservation
// @route   POST /api/hotel/reservations
const createReservation = async (req, res) => {
  const { guestData, roomId, checkInDate, checkOutDate, numberOfGuests } = req.body;
  try {
    // 1. Find or Create Guest
    let guest = await Guest.findOne({ phone: guestData.phone, businessId: req.user.businessId });
    if (!guest) {
      guest = await Guest.create({ ...guestData, businessId: req.user.businessId });
    }

    // 2. Overbooking Protection
    const existing = await Reservation.findOne({
      roomId,
      status: 'Confirmed',
      $or: [
        { checkInDate: { $lt: checkOutDate }, checkOutDate: { $gt: checkInDate } }
      ]
    });

    if (existing) {
      return res.status(400).json({ message: 'Room already reserved for those dates' });
    }

    // 3. Create Reservation
    const reservation = await Reservation.create({
      guestId: guest._id,
      roomId,
      checkInDate,
      checkOutDate,
      numberOfGuests,
      businessId: req.user.businessId
    });

    // 4. Update Room Status
    await Room.findByIdAndUpdate(roomId, { status: 'Reserved' });

    res.status(201).json(reservation);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Check-In guest
// @route   POST /api/hotel/checkin
const checkIn = async (req, res) => {
  const { reservationId, roomId, guestId, expectedCheckOut } = req.body;
  try {
    const stay = await Stay.create({
      roomId,
      guestId,
      expectedCheckOut,
      businessId: req.user.businessId
    });

    if (reservationId) {
      await Reservation.findByIdAndUpdate(reservationId, { status: 'Checked-In' });
    }

    await Room.findByIdAndUpdate(roomId, { status: 'Occupied' });

    res.status(201).json(stay);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Billing details for checkout
// @route   GET /api/hotel/billing/:stayId
const getBilling = async (req, res) => {
  try {
    const stay = await Stay.findById(req.params.stayId)
      .populate('roomId')
      .populate('guestId');
    if (!stay) return res.status(404).json({ message: 'Stay not found' });

    const roomOrders = await Order.find({ stayId: stay._id, status: { $ne: 'Cancelled' } });
    const orderTotal = roomOrders.reduce((acc, order) => acc + order.total, 0);

    // Calculate room cost
    const nights = Math.ceil((new Date() - new Date(stay.checkInTime)) / (1000 * 60 * 60 * 24)) || 1;
    const roomCost = nights * stay.roomId.pricePerNight;

    res.json({
      stay,
      roomCost,
      orderTotal,
      grandTotal: roomCost + orderTotal,
      orders: roomOrders
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Complete checkout and process payment
// @route   POST /api/hotel/checkout
const completeCheckout = async (req, res) => {
  const { stayId, paymentMethod, amountPaid } = req.body;
  try {
    const stay = await Stay.findById(stayId);
    if (!stay) return res.status(404).json({ message: 'Stay not found' });

    // Mark stay completed
    stay.status = 'Completed';
    stay.checkOutTime = Date.now();
    stay.billTotal = amountPaid;
    await stay.save();

    // Mark Room for Cleaning
    await Room.findByIdAndUpdate(stay.roomId, { status: 'Cleaning' });

    res.json({ message: 'Checkout successful!', stay });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get active stay for a room
// @route   GET /api/hotel/rooms/:roomId/stay
const getActiveStayByRoom = async (req, res) => {
  try {
    const stay = await Stay.findOne({ roomId: req.params.roomId, status: 'Active' }).populate('guestId');
    if (!stay) return res.status(404).json({ message: 'No active stay found' });
    res.json(stay);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all reservations
// @route   GET /api/hotel/reservations
const getReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({ businessId: req.user.businessId }).populate('guestId');
    res.json(reservations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update room status (Housekeeping)
// @route   PUT /api/hotel/rooms/:id/status
const updateRoomStatus = async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getRooms, createReservation, checkIn, getBilling, completeCheckout, getActiveStayByRoom, getReservations, updateRoomStatus };
