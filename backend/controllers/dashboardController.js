const Order = require('../models/Order');
const Stay = require('../models/Stay');
const Table = require('../models/Table');
const Room = require('../models/Room');
const KitchenTicket = require('../models/KitchenTicket');
const Ingredient = require('../models/Ingredient');
const Reservation = require('../models/Reservation');

// @desc    Get dashboard aggregated data
// @route   GET /api/dashboard
const getDashboardData = async (req, res) => {
  const businessId = req.user.businessId;

  try {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();

    // 1. Key Metrics
    // Revenue Today (from Orders and completed Stays)
    const [orderStats] = await Order.aggregate([
      { $match: { businessId, status: 'Completed', createdAt: { $gte: todayStart, $lte: todayEnd } } },
      { $group: { _id: null, revenue: { $sum: '$total' }, count: { $sum: 1 } } }
    ]);
    const [stayStats] = await Stay.aggregate([
      { $match: { businessId, status: 'Completed', checkOutTime: { $gte: todayStart, $lte: todayEnd } } },
      { $group: { _id: null, revenue: { $sum: '$billTotal' } } }
    ]);
    
    const revenueToday = (orderStats?.revenue || 0) + (stayStats?.revenue || 0);
    const ordersToday = orderStats?.count || 0;

    const activeTables = await Table.countDocuments({ businessId, status: 'Occupied' });
    const rooms = await Room.find({ businessId });
    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter(r => r.status === 'Occupied').length;
    const availableRooms = rooms.filter(r => r.status === 'Available').length;
    const reservedRooms = rooms.filter(r => r.status === 'Reserved').length;
    const cleaningRooms = rooms.filter(r => r.status === 'Cleaning').length;
    const maintenanceRooms = rooms.filter(r => r.status === 'Maintenance').length;

    const keyMetrics = {
      revenueToday: Math.round(revenueToday),
      ordersToday,
      activeTables,
      occupiedRooms,
      availableRooms
    };

    // 2. Restaurant Overview
    const activeOrders = await Order.countDocuments({ businessId, status: { $in: ['Pending', 'Preparing', 'Ready'] } });
    const preparingOrders = await KitchenTicket.countDocuments({ businessId, status: 'Preparing' });
    const readyOrders = await KitchenTicket.countDocuments({ businessId, status: 'Ready' });

    // Top selling items past 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const topItems = await Order.aggregate([
      { $match: { businessId, status: 'Completed', createdAt: { $gte: thirtyDaysAgo } } },
      { $unwind: '$items' },
      { $group: { _id: '$items.name', totalQty: { $sum: '$items.quantity' } } },
      { $sort: { totalQty: -1 } },
      { $limit: 3 },
      { $project: { name: '$_id', _id: 0, qty: '$totalQty' } }
    ]);

    const restaurantOverview = {
      activeOrders,
      preparingOrders,
      readyOrders,
      topItems
    };

    // 3. Hotel Overview
    const hotelOverview = {
      totalRooms,
      occupiedRooms,
      reservedRooms,
      cleaningRooms,
      maintenanceRooms,
      occupancyRate: totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0
    };

    // 4. Inventory Alerts
    const allIngredients = await Ingredient.find({ businessId });
    const lowStockAlerts = allIngredients
      .filter(i => i.currentStock <= i.minStockLevel)
      .map(i => ({
        name: i.name,
        remaining: i.currentStock,
        unit: i.unit,
        isOut: i.currentStock === 0
      }))
      .slice(0, 5); // Limit to top 5 alerts

    // 5. Recent Activity (Mix of Orders, Check-ins, Reservations)
    const recentActivityLimit = 6;
    
    const recentOrders = await Order.find({ businessId })
      .sort({ createdAt: -1 })
      .limit(recentActivityLimit)
      .select('orderNumber tableId total status createdAt')
      .populate('tableId', 'number');
      
    const recentStays = await Stay.find({ businessId })
      .sort({ checkInTime: -1 })
      .limit(recentActivityLimit)
      .select('roomId guestId checkInTime')
      .populate('roomId', 'roomNumber')
      .populate('guestId', 'name');
      
    const recentReservations = await Reservation.find({ businessId })
      .sort({ createdAt: -1 })
      .limit(recentActivityLimit)
      .select('roomId guestId status createdAt')
      .populate('roomId', 'roomNumber')
      .populate('guestId', 'name');

    // Combine and sort
    const activity = [
      ...recentOrders.map(o => {
        const orderId = o.orderNumber ? `#${o.orderNumber}` : `${o.tableId?.number || 'T'}-${Math.round(o.total)}`;
        return {
          type: 'Order',
          id: o._id,
          desc: `Order ${orderId} - Table ${o.tableId?.number || 'Takeaway'} - ₹${Math.round(o.total)}`,
          time: o.createdAt
        };
      }),
      ...recentStays.map(s => ({
        type: 'Check-in',
        id: s._id,
        desc: `Check-in - Room ${s.roomId?.roomNumber} - ${s.guestId?.name}`,
        time: s.checkInTime
      })),
      ...recentReservations.map(r => ({
        type: 'Reservation',
        id: r._id,
        desc: `Reservation ${r.status} - Room ${r.roomId?.roomNumber} - ${r.guestId?.name}`,
        time: r.createdAt
      }))
    ];

    activity.sort((a, b) => b.time - a.time);
    const recentActivity = activity.slice(0, recentActivityLimit);

    res.json({
      keyMetrics,
      restaurantOverview,
      hotelOverview,
      inventoryAlerts: lowStockAlerts,
      recentActivity
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getDashboardData };
