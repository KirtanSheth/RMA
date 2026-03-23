const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const Business = require('./models/Business');
const User = require('./models/User');
const Table = require('./models/Table');
const MenuItem = require('./models/MenuItem');
const Supplier = require('./models/Supplier');
const Ingredient = require('./models/Ingredient');
const InventoryLog = require('./models/InventoryLog');
const KitchenTicket = require('./models/KitchenTicket');
const Room = require('./models/Room');
const Guest = require('./models/Guest');
const Reservation = require('./models/Reservation');
const Stay = require('./models/Stay');
const Order = require('./models/Order');
const Payment = require('./models/Payment');

dotenv.config();

mongoose.connect(process.env.MONGODB_URI);

// Helper: get a random date within last N days
const randomDate = (daysBack) => {
  const d = new Date();
  d.setDate(d.getDate() - Math.floor(Math.random() * daysBack));
  d.setHours(Math.floor(Math.random() * 14) + 9); // 9am to 11pm
  d.setMinutes(Math.floor(Math.random() * 60));
  return d;
};

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const seedData = async () => {
  try {
    // ─── Clear ───
    await Business.deleteMany();
    await User.deleteMany();
    await Table.deleteMany();
    await MenuItem.deleteMany();
    await Supplier.deleteMany();
    await Ingredient.deleteMany();
    await InventoryLog.deleteMany();
    await KitchenTicket.deleteMany();
    await Room.deleteMany();
    await Guest.deleteMany();
    await Reservation.deleteMany();
    await Stay.deleteMany();
    await Order.deleteMany();
    await Payment.deleteMany();

    console.log('Cleared existing data.');

    // ─── Business ───
    const business = await Business.create({
      name: 'The Grand Diner & Suites',
      type: 'both',
      email: 'contact@granddiner.in'
    });

    // ─── Admin User ───
    await User.create({
      name: 'Admin Manager',
      email: 'admin@test.com',
      password: 'password123',
      role: 'manager',
      businessId: business._id
    });

    // ─── Supplier ───
    const supplier = await Supplier.create({
      name: 'Mumbai Fresh Supplies',
      contact: '+91 98765 43210',
      address: 'APMC Market, Vashi, Navi Mumbai',
      businessId: business._id
    });

    // ─── Ingredients ───
    const raw = [
      { name: 'Atta (Wheat Flour)', currentStock: 80, unit: 'kg', minStockLevel: 10 },
      { name: 'Basmati Rice', currentStock: 60, unit: 'kg', minStockLevel: 8 },
      { name: 'Mozzarella Cheese', currentStock: 15, unit: 'kg', minStockLevel: 2 },
      { name: 'Tomato Puree', currentStock: 20, unit: 'liters', minStockLevel: 3 },
      { name: 'Boneless Chicken', currentStock: 25, unit: 'kg', minStockLevel: 5 },
      { name: 'Mutton', currentStock: 15, unit: 'kg', minStockLevel: 3 },
      { name: 'Paneer', currentStock: 12, unit: 'kg', minStockLevel: 2 },
      { name: 'Fresh Cream', currentStock: 10, unit: 'liters', minStockLevel: 2 },
      { name: 'Onions', currentStock: 30, unit: 'kg', minStockLevel: 5 },
      { name: 'Garlic', currentStock: 5, unit: 'kg', minStockLevel: 1 },
      { name: 'Ginger', currentStock: 3, unit: 'kg', minStockLevel: 0.5 },
      { name: 'Dal (Lentils)', currentStock: 20, unit: 'kg', minStockLevel: 4 },
      { name: 'Butter', currentStock: 8, unit: 'kg', minStockLevel: 1 },
      { name: 'Oil (Refined)', currentStock: 15, unit: 'liters', minStockLevel: 3 },
      { name: 'Eggs', currentStock: 120, unit: 'pcs', minStockLevel: 20 },
      { name: 'Milk', currentStock: 20, unit: 'liters', minStockLevel: 5 },
      { name: 'Bread', currentStock: 20, unit: 'pcs', minStockLevel: 5 },
      { name: 'Fresh Prawns', currentStock: 8, unit: 'kg', minStockLevel: 1 },
      { name: 'Fish Fillet', currentStock: 6, unit: 'kg', minStockLevel: 1 },
      { name: 'Sweet Corn', currentStock: 5, unit: 'kg', minStockLevel: 1 },
      { name: 'Capsicum', currentStock: 4, unit: 'kg', minStockLevel: 1 },
      { name: 'Coriander', currentStock: 2, unit: 'kg', minStockLevel: 0.5 },
      { name: 'Vanilla Essence', currentStock: 1, unit: 'liters', minStockLevel: 0.2 },
      { name: 'Sugar', currentStock: 10, unit: 'kg', minStockLevel: 2 },
      { name: 'Maida (Refined Flour)', currentStock: 15, unit: 'kg', minStockLevel: 3 },
    ];

    const ingredients = await Ingredient.insertMany(
      raw.map(i => ({ ...i, supplierId: supplier._id, businessId: business._id }))
    );

    // Helper to find ingredient by name index
    const ing = (name) => ingredients.find(i => i.name === name);

    // ─── 10 Tables ───
    const tables = [];
    for (let i = 1; i <= 10; i++) {
      tables.push({ number: i.toString(), businessId: business._id });
    }
    const createdTables = await Table.insertMany(tables);

    // ─── 50 Menu Items in INR ───
    const menuData = [
      // Starters (12)
      { name: 'Veg Spring Rolls', category: 'Starters', price: 180, recipe: [{ ingredientId: ing('Maida (Refined Flour)')._id, quantityRequired: 0.05 }] },
      { name: 'Paneer Tikka', category: 'Starters', price: 280, recipe: [{ ingredientId: ing('Paneer')._id, quantityRequired: 0.15 }, { ingredientId: ing('Capsicum')._id, quantityRequired: 0.05 }] },
      { name: 'Chicken Tikka', category: 'Starters', price: 320, recipe: [{ ingredientId: ing('Boneless Chicken')._id, quantityRequired: 0.2 }] },
      { name: 'Prawn Cocktail', category: 'Starters', price: 380, recipe: [{ ingredientId: ing('Fresh Prawns')._id, quantityRequired: 0.15 }] },
      { name: 'Garlic Bread', category: 'Starters', price: 120, recipe: [{ ingredientId: ing('Bread')._id, quantityRequired: 2 }, { ingredientId: ing('Butter')._id, quantityRequired: 0.02 }] },
      { name: 'Veg Manchurian', category: 'Starters', price: 200, recipe: [{ ingredientId: ing('Maida (Refined Flour)')._id, quantityRequired: 0.05 }] },
      { name: 'Fish Tikka', category: 'Starters', price: 360, recipe: [{ ingredientId: ing('Fish Fillet')._id, quantityRequired: 0.2 }] },
      { name: 'Stuffed Mushrooms', category: 'Starters', price: 240, recipe: [{ ingredientId: ing('Mozzarella Cheese')._id, quantityRequired: 0.05 }] },
      { name: 'Chicken Lollipop', category: 'Starters', price: 300, recipe: [{ ingredientId: ing('Boneless Chicken')._id, quantityRequired: 0.18 }] },
      { name: 'Dahi Puri', category: 'Starters', price: 150, recipe: [{ ingredientId: ing('Coriander')._id, quantityRequired: 0.01 }] },
      { name: 'Corn Chaat', category: 'Starters', price: 160, recipe: [{ ingredientId: ing('Sweet Corn')._id, quantityRequired: 0.15 }] },
      { name: 'Egg Devil', category: 'Starters', price: 180, recipe: [{ ingredientId: ing('Eggs')._id, quantityRequired: 2 }] },

      // Main Course (16)
      { name: 'Butter Chicken', category: 'Main Course', price: 380, recipe: [{ ingredientId: ing('Boneless Chicken')._id, quantityRequired: 0.25 }, { ingredientId: ing('Butter')._id, quantityRequired: 0.03 }, { ingredientId: ing('Tomato Puree')._id, quantityRequired: 0.1 }] },
      { name: 'Mutton Rogan Josh', category: 'Main Course', price: 450, recipe: [{ ingredientId: ing('Mutton')._id, quantityRequired: 0.25 }] },
      { name: 'Paneer Butter Masala', category: 'Main Course', price: 320, recipe: [{ ingredientId: ing('Paneer')._id, quantityRequired: 0.2 }, { ingredientId: ing('Butter')._id, quantityRequired: 0.03 }] },
      { name: 'Dal Makhani', category: 'Main Course', price: 260, recipe: [{ ingredientId: ing('Dal (Lentils)')._id, quantityRequired: 0.15 }, { ingredientId: ing('Butter')._id, quantityRequired: 0.02 }] },
      { name: 'Chicken Tikka Masala', category: 'Main Course', price: 400, recipe: [{ ingredientId: ing('Boneless Chicken')._id, quantityRequired: 0.25 }, { ingredientId: ing('Fresh Cream')._id, quantityRequired: 0.05 }] },
      { name: 'Margherita Pizza', category: 'Main Course', price: 350, recipe: [{ ingredientId: ing('Maida (Refined Flour)')._id, quantityRequired: 0.2 }, { ingredientId: ing('Mozzarella Cheese')._id, quantityRequired: 0.15 }, { ingredientId: ing('Tomato Puree')._id, quantityRequired: 0.08 }] },
      { name: 'Chicken Pizza', category: 'Main Course', price: 420, recipe: [{ ingredientId: ing('Maida (Refined Flour)')._id, quantityRequired: 0.2 }, { ingredientId: ing('Boneless Chicken')._id, quantityRequired: 0.12 }] },
      { name: 'Fish Curry', category: 'Main Course', price: 380, recipe: [{ ingredientId: ing('Fish Fillet')._id, quantityRequired: 0.25 }] },
      { name: 'Prawn Masala', category: 'Main Course', price: 480, recipe: [{ ingredientId: ing('Fresh Prawns')._id, quantityRequired: 0.25 }] },
      { name: 'Shahi Paneer', category: 'Main Course', price: 340, recipe: [{ ingredientId: ing('Paneer')._id, quantityRequired: 0.2 }, { ingredientId: ing('Fresh Cream')._id, quantityRequired: 0.05 }] },
      { name: 'Kadai Chicken', category: 'Main Course', price: 380, recipe: [{ ingredientId: ing('Boneless Chicken')._id, quantityRequired: 0.25 }, { ingredientId: ing('Capsicum')._id, quantityRequired: 0.08 }] },
      { name: 'Mixed Veg Curry', category: 'Main Course', price: 240, recipe: [{ ingredientId: ing('Oil (Refined)')._id, quantityRequired: 0.02 }] },
      { name: 'Egg Curry', category: 'Main Course', price: 220, recipe: [{ ingredientId: ing('Eggs')._id, quantityRequired: 3 }] },
      { name: 'Pav Bhaji', category: 'Main Course', price: 180, recipe: [{ ingredientId: ing('Bread')._id, quantityRequired: 2 }, { ingredientId: ing('Butter')._id, quantityRequired: 0.03 }] },
      { name: 'Chole Bhature', category: 'Main Course', price: 200, recipe: [{ ingredientId: ing('Maida (Refined Flour)')._id, quantityRequired: 0.15 }] },
      { name: 'Mushroom Masala', category: 'Main Course', price: 280, recipe: [{ ingredientId: ing('Tomato Puree')._id, quantityRequired: 0.06 }] },

      // Rice & Breads (8)
      { name: 'Chicken Biryani', category: 'Rice & Breads', price: 360, recipe: [{ ingredientId: ing('Basmati Rice')._id, quantityRequired: 0.15 }, { ingredientId: ing('Boneless Chicken')._id, quantityRequired: 0.2 }] },
      { name: 'Mutton Biryani', category: 'Rice & Breads', price: 420, recipe: [{ ingredientId: ing('Basmati Rice')._id, quantityRequired: 0.15 }, { ingredientId: ing('Mutton')._id, quantityRequired: 0.2 }] },
      { name: 'Veg Biryani', category: 'Rice & Breads', price: 260, recipe: [{ ingredientId: ing('Basmati Rice')._id, quantityRequired: 0.15 }] },
      { name: 'Jeera Rice', category: 'Rice & Breads', price: 160, recipe: [{ ingredientId: ing('Basmati Rice')._id, quantityRequired: 0.12 }] },
      { name: 'Butter Naan', category: 'Rice & Breads', price: 60, recipe: [{ ingredientId: ing('Atta (Wheat Flour)')._id, quantityRequired: 0.08 }, { ingredientId: ing('Butter')._id, quantityRequired: 0.01 }] },
      { name: 'Garlic Naan', category: 'Rice & Breads', price: 70, recipe: [{ ingredientId: ing('Atta (Wheat Flour)')._id, quantityRequired: 0.08 }, { ingredientId: ing('Garlic')._id, quantityRequired: 0.01 }] },
      { name: 'Tandoori Roti', category: 'Rice & Breads', price: 40, recipe: [{ ingredientId: ing('Atta (Wheat Flour)')._id, quantityRequired: 0.08 }] },
      { name: 'Egg Fried Rice', category: 'Rice & Breads', price: 220, recipe: [{ ingredientId: ing('Basmati Rice')._id, quantityRequired: 0.1 }, { ingredientId: ing('Eggs')._id, quantityRequired: 2 }] },

      // Desserts (7)
      { name: 'Gulab Jamun', category: 'Desserts', price: 120, recipe: [{ ingredientId: ing('Maida (Refined Flour)')._id, quantityRequired: 0.05 }, { ingredientId: ing('Sugar')._id, quantityRequired: 0.08 }] },
      { name: 'Rasgulla', category: 'Desserts', price: 140, recipe: [{ ingredientId: ing('Paneer')._id, quantityRequired: 0.1 }, { ingredientId: ing('Sugar')._id, quantityRequired: 0.1 }] },
      { name: 'Ice Cream (2 Scoops)', category: 'Desserts', price: 150, recipe: [{ ingredientId: ing('Milk')._id, quantityRequired: 0.15 }, { ingredientId: ing('Sugar')._id, quantityRequired: 0.04 }] },
      { name: 'Chocolate Brownie', category: 'Desserts', price: 200, recipe: [{ ingredientId: ing('Maida (Refined Flour)')._id, quantityRequired: 0.08 }, { ingredientId: ing('Eggs')._id, quantityRequired: 1 }] },
      { name: 'Gajar Halwa', category: 'Desserts', price: 160, recipe: [{ ingredientId: ing('Milk')._id, quantityRequired: 0.2 }, { ingredientId: ing('Sugar')._id, quantityRequired: 0.06 }] },
      { name: 'Fruit Custard', category: 'Desserts', price: 180, recipe: [{ ingredientId: ing('Milk')._id, quantityRequired: 0.2 }] },
      { name: 'Kheer', category: 'Desserts', price: 140, recipe: [{ ingredientId: ing('Basmati Rice')._id, quantityRequired: 0.04 }, { ingredientId: ing('Milk')._id, quantityRequired: 0.3 }] },

      // Drinks (7)
      { name: 'Fresh Lime Soda', category: 'Drinks', price: 80, recipe: [] },
      { name: 'Mango Lassi', category: 'Drinks', price: 120, recipe: [{ ingredientId: ing('Milk')._id, quantityRequired: 0.15 }, { ingredientId: ing('Sugar')._id, quantityRequired: 0.02 }] },
      { name: 'Masala Chai', category: 'Drinks', price: 60, recipe: [{ ingredientId: ing('Milk')._id, quantityRequired: 0.1 }] },
      { name: 'Cold Coffee', category: 'Drinks', price: 140, recipe: [{ ingredientId: ing('Milk')._id, quantityRequired: 0.2 }, { ingredientId: ing('Sugar')._id, quantityRequired: 0.02 }] },
      { name: 'Watermelon Juice', category: 'Drinks', price: 100, recipe: [{ ingredientId: ing('Sugar')._id, quantityRequired: 0.01 }] },
      { name: 'Mineral Water', category: 'Drinks', price: 40, recipe: [] },
      { name: 'Soft Drink (Pepsi/Coke)', category: 'Drinks', price: 70, recipe: [] },
    ];

    const menuItems = await MenuItem.insertMany(
      menuData.map(item => ({ ...item, isAvailable: true, businessId: business._id }))
    );

    console.log(`Created ${menuItems.length} menu items.`);

    // ─── 12 Rooms (all pricePerNight in ₹) ───
    const roomsData = [
      { roomNumber: '101', type: 'Single', floor: 1, pricePerNight: 2500, status: 'Available' },
      { roomNumber: '102', type: 'Single', floor: 1, pricePerNight: 2500, status: 'Occupied' },
      { roomNumber: '103', type: 'Deluxe', floor: 1, pricePerNight: 4500, status: 'Available' },
      { roomNumber: '104', type: 'Deluxe', floor: 1, pricePerNight: 4500, status: 'Cleaning' },
      { roomNumber: '201', type: 'Double', floor: 2, pricePerNight: 4800, status: 'Occupied' },
      { roomNumber: '202', type: 'Suite', floor: 2, pricePerNight: 8000, status: 'Available' },
      { roomNumber: '203', type: 'Suite', floor: 2, pricePerNight: 8500, status: 'Available' },
      { roomNumber: '204', type: 'Double', floor: 2, pricePerNight: 2800, status: 'Occupied' },
      { roomNumber: '301', type: 'Suite', floor: 3, pricePerNight: 9000, status: 'Available' },
      { roomNumber: '302', type: 'Suite', floor: 3, pricePerNight: 15000, status: 'Occupied' },
      { roomNumber: '303', type: 'Deluxe', floor: 3, pricePerNight: 5000, status: 'Maintenance' },
      { roomNumber: '304', type: 'Single', floor: 3, pricePerNight: 2500, status: 'Available' },
    ];
    const rooms = await Room.insertMany(roomsData.map(r => ({ ...r, businessId: business._id })));

    // ─── 10 Guests ───
    const guestNames = [
      { name: 'Vikram Singh', email: 'vikram@email.com', phone: '9988776655' },
      { name: 'Priya Sharma', email: 'priya@email.com', phone: '8877665544' },
      { name: 'Arjun Mehta', email: 'arjun@email.com', phone: '7766554433' },
      { name: 'Neha Patel', email: 'neha@email.com', phone: '6655443322' },
      { name: 'Rohit Kumar', email: 'rohit@email.com', phone: '5544332211' },
      { name: 'Sunita Reddy', email: 'sunita@email.com', phone: '9977885566' },
      { name: 'Amit Joshi', email: 'amit@email.com', phone: '8866774455' },
      { name: 'Kavya Nair', email: 'kavya@email.com', phone: '7755663344' },
      { name: 'Rahul Gupta', email: 'rahul@email.com', phone: '6644552233' },
      { name: 'Meera Iyer', email: 'meera@email.com', phone: '5533441122' },
    ];
    const guests = await Guest.insertMany(guestNames.map(g => ({ ...g, businessId: business._id })));

    // ─── Create 15 Sample Completed Stays (last 30 days) for Hotel Analytics ───
    for (let i = 0; i < 15; i++) {
      const checkIn = randomDate(30);
      const nights = Math.floor(Math.random() * 3) + 1;
      const checkOut = new Date(checkIn);
      checkOut.setDate(checkOut.getDate() + nights);
      const room = pick(rooms);
      const guest = pick(guests);

      await Stay.create({
        roomId: room._id,
        guestId: guest._id,
        checkInTime: checkIn,
        expectedCheckOut: checkOut,
        checkOutTime: checkOut,
        status: 'Completed',
        billTotal: room.pricePerNight * nights,
        businessId: business._id,
      });
    }

    // ─── Create 2 Active Stays for the Occupied rooms ───
    const occupiedRooms = rooms.filter(r => r.status === 'Occupied');
    for (const room of occupiedRooms) {
      const guest = pick(guests);
      const checkIn = new Date();
      checkIn.setDate(checkIn.getDate() - Math.floor(Math.random() * 3));

      await Stay.create({
        roomId: room._id,
        guestId: guest._id,
        checkInTime: checkIn,
        expectedCheckOut: new Date(Date.now() + 86400000),
        status: 'Active',
        billTotal: room.pricePerNight,
        businessId: business._id,
      });
    }

    // ─── Create 60 Sample Completed Restaurant Orders (last 30 days) ───
    const methods = ['Cash', 'Card', 'UPI'];

    for (let i = 0; i < 60; i++) {
      const orderDate = randomDate(30);

      const numItems = Math.floor(Math.random() * 4) + 1;
      const selectedItems = [];
      for (let j = 0; j < numItems; j++) {
        const mi = pick(menuItems);
        const qty = Math.floor(Math.random() * 3) + 1;
        selectedItems.push({
          menuItem: mi._id,
          name: mi.name,
          quantity: qty,
          price: mi.price,
          kitchenStatus: 'Ready'
        });
      }

      const subtotal = selectedItems.reduce((s, it) => s + it.price * it.quantity, 0);
      const tax = Math.round(subtotal * 0.05);
      const total = subtotal + tax;
      const table = pick(createdTables);
      const method = pick(methods);

      const order = await Order.create({
        tableId: table._id,
        items: selectedItems,
        subtotal,
        tax,
        discount: 0,
        total,
        paymentMethod: method,
        status: 'Completed',
        businessId: business._id,
      });

      await Payment.create({
        orderId: order._id,
        tableId: table._id,
        amount: total,
        method,
        status: 'Completed',
        businessId: business._id,
      });

      // Inventory consumption logs
      for (const item of selectedItems) {
        const mi = menuItems.find(m => m._id.equals(item.menuItem));
        if (mi && mi.recipe && mi.recipe.length > 0) {
          for (const r of mi.recipe) {
            await InventoryLog.create({
              ingredientId: r.ingredientId,
              actionType: 'Order',
              quantityChange: -(r.quantityRequired * item.quantity),
              reason: `Order: ${mi.name} x${item.quantity}`,
              businessId: business._id,
            });
          }
        }
      }
    }

    console.log('Seed Complete!');
    console.log('─────────────────────────────────────');
    console.log('Login: admin@test.com / password123');
    console.log('Menu items  : 50');
    console.log('Rooms       : 12');
    console.log('Guests      : 10');
    console.log('Orders      : 60 (completed, last 30 days)');
    console.log('Hotel Stays : 15 (completed) + active stays');
    console.log('─────────────────────────────────────');
    process.exit();
  } catch (error) {
    console.error('Seed Error:', error.message);
    if (error.errors) {
      Object.keys(error.errors).forEach(key => {
        console.error(`Validation Error [${key}]:`, error.errors[key].message);
      });
    }
    process.exit(1);
  }
};

seedData();
