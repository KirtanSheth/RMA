const Order = require('../models/Order');
const Table = require('../models/Table');
const Payment = require('../models/Payment');
const KitchenTicket = require('../models/KitchenTicket');
const MenuItem = require('../models/MenuItem');
const Ingredient = require('../models/Ingredient');
const InventoryLog = require('../models/InventoryLog');
const crypto = require('crypto');

const generateOrderNumber = () => {
  return `ORD-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
};

// Send to Kitchen (Create or Update Active Order for Table or Hotel Room)
const sendToKitchen = async (req, res) => {
  const { tableId, stayId, items, subtotal, tax, total, notes } = req.body;

  try {
    // 1. INVENTORY CHECK & DEDUCTION
    for (const item of items) {
      const menuDetail = await MenuItem.findById(item.menuItem);
      if (!menuDetail || !menuDetail.recipe || menuDetail.recipe.length === 0) continue;

      for (const recipeItem of menuDetail.recipe) {
        const totalNeeded = recipeItem.quantityRequired * item.quantity;
        const ingredient = await Ingredient.findById(recipeItem.ingredientId);
        
        if (!ingredient || ingredient.currentStock < totalNeeded) {
          return res.status(400).json({ 
            message: `Insufficient stock for ${ingredient ? ingredient.name : 'unknown ingredient'}. Need ${totalNeeded}${ingredient ? ingredient.unit : ''}, have ${ingredient ? ingredient.currentStock : 0}${ingredient ? ingredient.unit : ''}.` 
          });
        }
      }
    }

    // Deduction logic (Skipped for brevity in replacement but MUST be present)
    for (const item of items) {
       const menuDetail = await MenuItem.findById(item.menuItem);
       if (!menuDetail || !menuDetail.recipe) continue;
       for (const recipeItem of menuDetail.recipe) {
         const totalNeeded = recipeItem.quantityRequired * item.quantity;
         const ingredient = await Ingredient.findById(recipeItem.ingredientId);
         ingredient.currentStock -= totalNeeded;
         await ingredient.save();
         await InventoryLog.create({
           ingredientId: ingredient._id,
           actionType: 'Order',
           quantityChange: -totalNeeded,
           reason: `Order for ${menuDetail.name} (${stayId ? 'Room' : 'Table'} ${stayId || tableId})`,
           businessId: req.user.businessId
         });
       }
    }

    let order;
    let table;

    if (tableId) {
      table = await Table.findById(tableId);
      if (!table) return res.status(404).json({ message: 'Table not found' });

      if (table.activeOrderId) {
        order = await Order.findById(table.activeOrderId);
        const newItems = items.map(item => ({ ...item, kitchenStatus: 'Pending', notes }));
        order.items.push(...newItems);
        order.subtotal += subtotal;
        order.tax += tax;
        order.total += total;
        order.status = 'Preparing';
        await order.save();
      } else {
        const newItems = items.map(item => ({ ...item, kitchenStatus: 'Pending', notes }));
        order = await Order.create({
          orderNumber: generateOrderNumber(),
          tableId,
          items: newItems,
          subtotal,
          tax,
          total,
          status: 'Preparing',
          staffId: req.user._id,
          businessId: req.user.businessId
        });
        table.activeOrderId = order._id;
        table.status = 'Occupied';
        await table.save();
      }
    } else if (stayId) {
      // Room Service Order
      const newItems = items.map(item => ({ ...item, kitchenStatus: 'Pending', notes }));
      order = await Order.create({
        orderNumber: generateOrderNumber(),
        stayId,
        items: newItems,
        subtotal,
        tax,
        total,
        status: 'Preparing', // For room service, we mark it as Preparing immediately
        paymentMethod: 'Room Bill',
        staffId: req.user._id,
        businessId: req.user.businessId
      });
    } else {
      return res.status(400).json({ message: 'Table ID or Stay ID required' });
    }

    // CREATE KITCHEN TICKET
    // (Logic remains same, but handle missing tableId in ticket)
    await KitchenTicket.create({
      orderId: order._id,
      tableId: tableId || null,
      stayId: stayId || null, // Add stayId to KitchenTicket if needed
      items: items.map(i => ({
        menuItem: i.menuItem,
        name: i.name,
        quantity: i.quantity,
        notes: notes || i.notes,
        status: 'Pending'
      })),
      status: 'Pending',
      businessId: req.user.businessId
    });

    res.status(200).json({ order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Complete Payment for a Table's Active Order
const completePayment = async (req, res) => {
  const { tableId, method, amount, splitDetails } = req.body;

  try {
    const table = await Table.findById(tableId).populate('activeOrderId');
    if (!table || !table.activeOrderId) {
      return res.status(404).json({ message: 'No active order found for this table' });
    }

    const order = table.activeOrderId;

    // Create Payment Record
    const payment = await Payment.create({
      orderId: order._id,
      tableId: table._id,
      amount,
      method,
      splitDetails,
      businessId: req.user.businessId
    });

    // Update Order
    order.status = 'Completed';
    order.paymentMethod = method;
    await order.save();

    // Reset Table
    table.activeOrderId = null;
    table.status = 'Available';
    await table.save();

    res.status(200).json({ message: 'Payment completed successfully', payment, order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get specific order details (used for reloading UI)
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.businessId.toString() !== req.user.businessId.toString()) {
       return res.status(403).json({ message: 'Not authorized' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all orders for a hotel stay
const getOrdersByStayId = async (req, res) => {
  try {
    const orders = await Order.find({ stayId: req.params.stayId });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { sendToKitchen, completePayment, getOrderById, getOrdersByStayId };
