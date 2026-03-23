const Order = require('../models/Order');
const Payment = require('../models/Payment');
const Stay = require('../models/Stay');
const Room = require('../models/Room');
const Ingredient = require('../models/Ingredient');
const InventoryLog = require('../models/InventoryLog');
const KitchenTicket = require('../models/KitchenTicket');

// Helper: date range from period query param
const getDateRange = (period) => {
  const now = new Date();
  let start;
  switch (period) {
    case 'today':
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case 'yesterday': {
      const y = new Date(now);
      y.setDate(y.getDate() - 1);
      start = new Date(y.getFullYear(), y.getMonth(), y.getDate());
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      return { start, end };
    }
    case 'week':
      start = new Date(now);
      start.setDate(start.getDate() - 7);
      break;
    case 'month':
      start = new Date(now);
      start.setDate(start.getDate() - 30);
      break;
    default:
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }
  return { start, end: new Date() };
};

// ─────────────────────────────────────────────
// GET /api/analytics/overview
// ─────────────────────────────────────────────
const getOverview = async (req, res) => {
  const businessId = req.user.businessId;
  const { start, end } = getDateRange(req.query.period || 'today');

  try {
    // --- Revenue & Order KPIs ---
    const [orderStats] = await Order.aggregate([
      {
        $match: {
          businessId,
          status: 'Completed',
          createdAt: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          totalOrders: { $sum: 1 },
          avgOrderValue: { $avg: '$total' }
        }
      }
    ]);

    // --- Hotel revenue (Stay billTotal) ---
    const [stayStats] = await Stay.aggregate([
      {
        $match: {
          businessId,
          status: 'Completed',
          checkOutTime: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: null,
          hotelRevenue: { $sum: '$billTotal' },
          totalCheckouts: { $sum: 1 }
        }
      }
    ]);

    // --- Daily revenue trend (last 14 days regardless of period for chart) ---
    const trendStart = new Date();
    trendStart.setDate(trendStart.getDate() - 13);
    trendStart.setHours(0, 0, 0, 0);

    const dailyTrend = await Order.aggregate([
      {
        $match: {
          businessId,
          status: 'Completed',
          createdAt: { $gte: trendStart }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          revenue: { $sum: '$total' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    const formattedTrend = dailyTrend.map(d => ({
      date: `${d._id.day}/${d._id.month}`,
      revenue: Math.round(d.revenue),
      orders: d.orders
    }));

    res.json({
      restaurantRevenue: Math.round(orderStats?.totalRevenue || 0),
      hotelRevenue: Math.round(stayStats?.hotelRevenue || 0),
      totalRevenue: Math.round((orderStats?.totalRevenue || 0) + (stayStats?.hotelRevenue || 0)),
      totalOrders: orderStats?.totalOrders || 0,
      totalCheckouts: stayStats?.totalCheckouts || 0,
      avgOrderValue: Math.round(orderStats?.avgOrderValue || 0),
      dailyTrend: formattedTrend
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /api/analytics/restaurant
// ─────────────────────────────────────────────
const getRestaurantAnalytics = async (req, res) => {
  const businessId = req.user.businessId;
  const { start, end } = getDateRange(req.query.period || 'week');

  try {
    const baseMatch = {
      businessId,
      status: 'Completed',
      createdAt: { $gte: start, $lte: end }
    };

    // Top selling items by quantity
    const topItems = await Order.aggregate([
      { $match: baseMatch },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.name',
          totalQty: { $sum: '$items.quantity' },
          totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
        }
      },
      { $sort: { totalQty: -1 } },
      { $limit: 8 },
      { $project: { name: '$_id', totalQty: 1, totalRevenue: { $round: ['$totalRevenue', 0] }, _id: 0 } }
    ]);

    // Orders by hour of day
    const ordersByHour = await Order.aggregate([
      { $match: baseMatch },
      {
        $group: {
          _id: { $hour: '$createdAt' },
          orders: { $sum: 1 },
          revenue: { $sum: '$total' }
        }
      },
      { $sort: { '_id': 1 } },
      {
        $project: {
          hour: {
            $concat: [
              { $toString: '$_id' },
              ':00'
            ]
          },
          orders: 1,
          revenue: { $round: ['$revenue', 0] },
          _id: 0
        }
      }
    ]);

    // Revenue by order status breakdown
    const orderStatusBreakdown = await Order.aggregate([
      {
        $match: {
          businessId,
          createdAt: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      },
      { $project: { status: '$_id', count: 1, _id: 0 } }
    ]);

    // Average kitchen prep time (from KitchenTickets)
    const prepTimeData = await KitchenTicket.aggregate([
      {
        $match: {
          businessId,
          status: 'Completed',
          completedAt: { $exists: true },
          createdAt: { $gte: start, $lte: end }
        }
      },
      {
        $project: {
          prepTimeMinutes: {
            $divide: [
              { $subtract: ['$completedAt', '$createdAt'] },
              60000
            ]
          }
        }
      },
      {
        $group: {
          _id: null,
          avgPrepTime: { $avg: '$prepTimeMinutes' }
        }
      }
    ]);

    // Total cancelled vs completed
    const completedOrders = orderStatusBreakdown.find(s => s.status === 'Completed')?.count || 0;
    const cancelledOrders = orderStatusBreakdown.find(s => s.status === 'Cancelled')?.count || 0;
    const totalOrders = orderStatusBreakdown.reduce((acc, s) => acc + s.count, 0);

    res.json({
      summary: {
        totalOrders,
        completedOrders,
        cancelledOrders,
        avgPrepTime: Math.round(prepTimeData[0]?.avgPrepTime || 0)
      },
      topItems,
      ordersByHour,
      orderStatusBreakdown
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /api/analytics/hotel
// ─────────────────────────────────────────────
const getHotelAnalytics = async (req, res) => {
  const businessId = req.user.businessId;
  const { start, end } = getDateRange(req.query.period || 'week');

  try {
    // All rooms
    const rooms = await Room.find({ businessId });
    const totalRooms = rooms.length;
    const occupiedRooms = rooms.filter(r => r.status === 'Occupied').length;
    const availableRooms = rooms.filter(r => r.status === 'Available').length;
    const occupancyRate = totalRooms > 0 ? Math.round((occupiedRooms / totalRooms) * 100) : 0;

    // Revenue from stays in period
    const [stayRevenue] = await Stay.aggregate([
      {
        $match: {
          businessId,
          status: 'Completed',
          checkOutTime: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$billTotal' },
          totalStays: { $sum: 1 }
        }
      }
    ]);

    // Stays checked IN per day (for trend chart)
    const staysPerDay = await Stay.aggregate([
      {
        $match: {
          businessId,
          checkInTime: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$checkInTime' },
            month: { $month: '$checkInTime' },
            day: { $dayOfMonth: '$checkInTime' }
          },
          checkIns: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
      {
        $project: {
          date: { $concat: [{ $toString: '$_id.day' }, '/', { $toString: '$_id.month' }] },
          checkIns: 1,
          _id: 0
        }
      }
    ]);

    // Revenue by room type
    const revenueByRoomType = await Stay.aggregate([
      {
        $match: {
          businessId,
          status: 'Completed',
          checkOutTime: { $gte: start, $lte: end }
        }
      },
      {
        $lookup: {
          from: 'rooms',
          localField: 'roomId',
          foreignField: '_id',
          as: 'room'
        }
      },
      { $unwind: '$room' },
      {
        $group: {
          _id: '$room.type',
          revenue: { $sum: '$billTotal' },
          stays: { $sum: 1 }
        }
      },
      { $project: { type: '$_id', revenue: { $round: ['$revenue', 0] }, stays: 1, _id: 0 } }
    ]);

    // Room status distribution for pie chart
    const roomStatusDist = rooms.reduce((acc, room) => {
      acc[room.status] = (acc[room.status] || 0) + 1;
      return acc;
    }, {});

    const roomStatusPie = Object.entries(roomStatusDist).map(([status, count]) => ({ status, count }));

    res.json({
      summary: {
        totalRooms,
        occupiedRooms,
        availableRooms,
        occupancyRate,
        totalRevenue: Math.round(stayRevenue?.totalRevenue || 0),
        totalStays: stayRevenue?.totalStays || 0
      },
      staysPerDay,
      revenueByRoomType,
      roomStatusPie
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ─────────────────────────────────────────────
// GET /api/analytics/inventory
// ─────────────────────────────────────────────
const getInventoryAnalytics = async (req, res) => {
  const businessId = req.user.businessId;

  try {
    // All ingredients with stock levels
    const ingredients = await Ingredient.find({ businessId });

    const totalInventoryValue = ingredients.reduce((acc, i) => acc + i.currentStock, 0);
    const lowStockItems = ingredients
      .filter(i => i.currentStock <= i.minStockLevel)
      .map(i => ({ name: i.name, currentStock: i.currentStock, unit: i.unit, minStockLevel: i.minStockLevel }));

    // Stock level distribution for chart
    const stockDistribution = ingredients.map(i => ({
      name: i.name,
      stock: Math.round(i.currentStock * 10) / 10,
      unit: i.unit,
      isLow: i.currentStock <= i.minStockLevel
    })).sort((a, b) => b.stock - a.stock).slice(0, 12);

    // Most consumed ingredients from InventoryLog (Order type = deduction)
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);

    const topConsumed = await InventoryLog.aggregate([
      {
        $match: {
          businessId,
          actionType: 'Order',
          createdAt: { $gte: last30Days }
        }
      },
      {
        $group: {
          _id: '$ingredientId',
          totalConsumed: { $sum: { $abs: '$quantityChange' } }
        }
      },
      {
        $lookup: {
          from: 'ingredients',
          localField: '_id',
          foreignField: '_id',
          as: 'ingredient'
        }
      },
      { $unwind: '$ingredient' },
      { $sort: { totalConsumed: -1 } },
      { $limit: 8 },
      {
        $project: {
          name: '$ingredient.name',
          unit: '$ingredient.unit',
          totalConsumed: { $round: ['$totalConsumed', 2] },
          _id: 0
        }
      }
    ]);

    // Waste tracking
    const [wasteStats] = await InventoryLog.aggregate([
      {
        $match: {
          businessId,
          actionType: 'Waste',
          createdAt: { $gte: last30Days }
        }
      },
      {
        $group: {
          _id: null,
          totalWaste: { $sum: { $abs: '$quantityChange' } },
          wasteEvents: { $sum: 1 }
        }
      }
    ]);

    res.json({
      summary: {
        totalIngredients: ingredients.length,
        lowStockCount: lowStockItems.length,
        totalInventoryValue: Math.round(totalInventoryValue * 10) / 10,
        totalWaste: Math.round((wasteStats?.totalWaste || 0) * 100) / 100,
        wasteEvents: wasteStats?.wasteEvents || 0
      },
      lowStockItems,
      stockDistribution,
      topConsumed
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getOverview, getRestaurantAnalytics, getHotelAnalytics, getInventoryAnalytics };
