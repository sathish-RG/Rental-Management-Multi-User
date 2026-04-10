const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const RentalCategory = require('./models/RentalCategory');

async function checkCategories() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const categories = await RentalCategory.find({});
        console.log('Rental Categories:');
        categories.forEach(cat => {
            console.log(`- ${cat.name}: "${cat.description}" (id: ${cat._id})`);
        });

        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

checkCategories();
