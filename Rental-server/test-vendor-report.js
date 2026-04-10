require('dotenv').config({ path: '/home/sathish/Main-Peojects/Products/Rental-Management/Rental-server/.env' });
const mongoose = require('mongoose');
const supplierReportController = require('./controllers/supplierReportController');

async function testReport() {
    try {
        const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/rental-management';
        await mongoose.connect(mongoUri);
        console.log('Connected to MongoDB');

        // Mock req and res for getAllSuppliersWithStats
        const req = {};
        const res = {
            json: (data) => console.log('✅ Success! Data returned:', JSON.stringify(data, null, 2)),
            status: (code) => {
                console.log('Returned Status:', code);
                return {
                    json: (data) => console.log('Response JSON:', data)
                }
            }
        };

        console.log('Testing getAllSuppliersWithStats...');
        await supplierReportController.getAllSuppliersWithStats(req, res);
        
        // Also pick a supplier and test detailed report if available
        const Supplier = require('./models/RentalSupplier');
        const supplier = await Supplier.findOne({ status: 'active' });
        
        if (supplier) {
            console.log('\nTesting getSupplierDetailedReport for:', supplier._id);
            const reqDetail = { params: { supplierId: supplier._id } };
            const resDetail = {
                json: (data) => console.log('✅ Detailed Report Success! Found inwards:', data.inwardHistory?.length, 'Found products:', data.products?.length),
                status: (code) => {
                    console.log('Detail Status:', code);
                    return { json: (data) => console.log('Detail JSON:', data) }
                }
            };
            await supplierReportController.getSupplierDetailedReport(reqDetail, resDetail);
        }

        process.exit(0);
    } catch (e) {
        console.error('Test Failed:', e);
        process.exit(1);
    }
}

testReport();
