require('dotenv').config({ path: '/home/sathish/Main-Peojects/Products/Rental-Management/Rental-server/.env' });
const mongoose = require('mongoose');

const Product = require('./models/Product');
const Inward = require('./models/Inward');

async function fixData() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/rental-management';
    await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB');

    // Find all inwards that have been added to inventory
    const inwards = await Inward.find({ inventoryAdded: true }).sort({ createdAt: 1 });
    console.log(`Found ${inwards.length} approved inwards with added inventory.`);

    let updatedCount = 0;

    for (const inward of inwards) {
      if (!inward.supplier) continue;

      for (const item of inward.items) {
        if (!item.product) continue;
        
        let productId;
        // Check if item.product is ObjectId or object
        if (typeof item.product === 'object' && item.product._id) {
          productId = item.product._id;
        } else if (typeof item.product === 'string' && item.product.match(/^[0-9a-fA-F]{24}$/)) {
          productId = item.product;
        }

        if (productId) {
          const product = await Product.findById(productId);
          if (product && String(product.supplier) !== String(inward.supplier)) {
            console.log(`Updating product ${product.name} with supplier ${inward.supplier}`);
            product.supplier = inward.supplier;
            await product.save();
            updatedCount++;
          }
        }
      }
    }

    // Also update from ProductBatch
    const ProductBatch = require('./models/ProductBatch');
    const batches = await ProductBatch.find({ supplier: { $ne: null } }).sort({ createdAt: 1 });
    let batchUpdatedCount = 0;
    for (const batch of batches) {
      const product = await Product.findById(batch.product);
      if (product && String(product.supplier) !== String(batch.supplier)) {
        console.log(`Updating product ${product.name} with supplier ${batch.supplier} from ProductBatch`);
        product.supplier = batch.supplier;
        await product.save();
        batchUpdatedCount++;
      }
    }

    console.log(`Retroactive fix complete. Updated ${updatedCount} products from Inwards and ${batchUpdatedCount} from ProductBatches.`);
    process.exit(0);
  } catch (error) {
    console.error('Error fixing data:', error);
    process.exit(1);
  }
}

fixData();
