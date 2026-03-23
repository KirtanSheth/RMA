const KitchenTicket = require('../models/KitchenTicket');
const Order = require('../models/Order');

// Get all active tickets
const getTickets = async (req, res) => {
  try {
    const tickets = await KitchenTicket.find({ 
      businessId: req.user.businessId,
      status: { $nin: ['Completed', 'Served'] } 
    }).populate('tableId', 'number')
      .populate({ path: 'stayId', populate: { path: 'roomId', select: 'roomNumber' } })
      .sort({ createdAt: 1 }); // Oldest first
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update Ticket Status (Pending -> Cooking -> Ready)
const updateTicketStatus = async (req, res) => {
  const { ticketId, status } = req.body;
  
  try {
    const ticket = await KitchenTicket.findById(ticketId);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });

    ticket.status = status;
    
    // Also update all embedded items if the whole ticket changes status
    ticket.items.forEach(item => {
      item.status = status;
    });

    await ticket.save();

    // Side effect: update original Order's items if Ticket becomes Ready
    if (status === 'Ready') {
       const order = await Order.findById(ticket.orderId);
       if (order) {
         // Naive matching for tracking overall order status, would be better synced with subdocument IDs in prod
         order.items.forEach(item => {
            const ticketItem = ticket.items.find(ti => ti.name === item.name && item.kitchenStatus !== 'Ready');
            if (ticketItem) item.kitchenStatus = 'Ready';
         });
         await order.save();
       }
    }

    res.json(ticket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getTickets, updateTicketStatus };
