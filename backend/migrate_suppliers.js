const mongoose = require('mongoose');
const Ingredient = require('./models/Ingredient');
const Supplier = require('./models/Supplier');
const Business = require('./models/Business');

async function migrate() {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/rma_db');
    console.log('Connected to MongoDB');

    const business = await Business.findOne({ name: 'The Grand Diner & Suites' });
    if (!business) {
        console.warn('Business not found by name, using first found business');
    }
    const bId = business ? business._id : (await Business.findOne({}))._id;

    // Create/Update Suppliers
    const suppliers = await Promise.all([
      Supplier.findOneAndUpdate(
        { name: 'Mumbai Dairy Fresh', businessId: bId },
        { contact: '+91 22 2345 6789', address: 'Dadar, Mumbai' },
        { upsert: true, new: true }
      ),
      Supplier.findOneAndUpdate(
        { name: 'Vashi Green Vegetables', businessId: bId },
        { contact: '+91 22 9876 5432', address: 'Vashi Market' },
        { upsert: true, new: true }
      ),
      Supplier.findOneAndUpdate(
        { name: 'Coastal Seafood Hub', businessId: bId },
        { contact: '+91 22 5555 4444', address: 'Colaba, Mumbai' },
        { upsert: true, new: true }
      ),
      Supplier.findOneAndUpdate(
        { name: 'Punjab Grains & Spices', businessId: bId },
        { contact: '+91 22 1111 2222', address: 'Byculla, Mumbai' },
        { upsert: true, new: true }
      )
    ]);

    const [dairy, veg, seafood, grains] = suppliers;

    const allIng = await Ingredient.find({ businessId: bId });
    
    for (const ing of allIng) {
      const name = ing.name.toLowerCase();
      let supId = grains._id; // Default

      if (name.includes('milk') || name.includes('cheese') || name.includes('paneer') || name.includes('cream') || name.includes('butter') || name.includes('eggs')) {
        supId = dairy._id;
      } else if (name.includes('tomato') || name.includes('onion') || name.includes('garlic') || name.includes('ginger') || name.includes('capsicum') || name.includes('coriander') || name.includes('corn') || name.includes('mushroom')) {
        supId = veg._id;
      } else if (name.includes('fish') || name.includes('prawn') || name.includes('mutton') || name.includes('chicken') || name.includes('meat')) {
        supId = seafood._id;
      } else if (name.includes('atta') || name.includes('rice') || name.includes('dal') || name.includes('maida') || name.includes('sugar') || name.includes('flour')) {
        supId = grains._id;
      }

      ing.supplierId = supId;
      await ing.save();
    }

    console.log(`Successfully migrated ${allIng.length} ingredients to categorized suppliers.`);
    process.exit(0);
  } catch (err) {
    console.error('Migration error:', err);
    process.exit(1);
  }
}

migrate();
