const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const checkTenants = async () => {
  try {
    const conn = await mongoose.createConnection(process.env.MONGODB_URI).asPromise();
    const TenantSchema = new mongoose.Schema({
      tenantId: String,
      name: String,
      enabledModules: [String]
    });
    const Tenant = conn.model('Tenant', TenantSchema);
    
    const tenants = await Tenant.find();
    console.log('--- Current Tenants in Master DB ---');
    tenants.forEach(t => {
      console.log(`TenantID: ${t.tenantId}`);
      console.log(`Name: ${t.name}`);
      console.log(`Enabled Modules: ${JSON.stringify(t.enabledModules)}`);
      console.log('---------------------------------');
    });
    
    await conn.close();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
};

checkTenants();
