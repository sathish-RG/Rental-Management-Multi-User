const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const updateSbbs = async () => {
  try {
    const conn = await mongoose.createConnection(process.env.MONGODB_URI).asPromise();
    const TenantSchema = new mongoose.Schema({
      tenantId: String,
      enabledModules: [String]
    });
    const Tenant = conn.model('Tenant', TenantSchema);
    
    console.log('--- Updating Tenant sbbs ---');
    const tenant = await Tenant.findOne({ tenantId: 'sbbs' });
    if (!tenant) {
      console.log('Tenant sbbs not found!');
    } else {
      console.log('Old modules:', tenant.enabledModules);
      if (!tenant.enabledModules.includes('service_repair')) {
        tenant.enabledModules.push('service_repair');
        await tenant.save();
        console.log('Successfully added service_repair to sbbs');
      } else {
        console.log('service_repair already present for sbbs');
      }
    }
    
    await conn.close();
    process.exit(0);
  } catch (err) {
    console.error('Error during update:', err);
    process.exit(1);
  }
};

updateSbbs();
