require('dotenv').config();
const mongoose = require('mongoose');
const reportController = require('./controllers/reportController');

async function testPnL() {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/rental_management');
        console.log('Connected to DB');

        const req = { params: { productId: '69b51083ee26a55b4ffbad24' } };
        const res = {
            json: (data) => console.log('SUCCESS:', JSON.stringify(data, null, 2)),
            status: (code) => {
                const s = { json: (data) => console.log(`ERROR (${code}):`, data) };
                return s;
            }
        };

        await reportController.getItemPnLReport(req, res);

    } catch (err) {
        console.error('Test script error:', err);
    } finally {
        await mongoose.disconnect();
    }
}

testPnL();
