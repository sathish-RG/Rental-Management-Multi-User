const mongoose = require('mongoose');
const tenantSchema = require('../models/Tenant');
const masterUserSchema = require('../models/MasterUser');

// We maintain a reference to the main connection pool
let masterConnection;

/**
 * Connects to the Master Database which stores admin and tenant metadata.
 */
const connectMasterDB = async () => {
  if (masterConnection) {
    return masterConnection;
  }
  try {
    // Connect to the master DB using existing environment logic
    masterConnection = mongoose.createConnection(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    masterConnection.on('connected', () => {
      console.log('🔗 Mongoose Master Database Connected');
    });

    masterConnection.on('error', (err) => {
      console.error('❌ Mongoose Master DB Connection Error:', err);
    });

    // Compile global models against the master connection ONLY
    masterConnection.model('Tenant', tenantSchema);
    masterConnection.model('MasterUser', masterUserSchema);

    // Initial seed for owner if it doesn't exist
    const MasterUser = masterConnection.model('MasterUser');
    MasterUser.countDocuments({ role: 'owner' }).then(async (count) => {
      if (count === 0) {
        await MasterUser.create({
          username: 'System Owner',
          email: 'owner@rentalapp.com',
          password: 'password123', // Hardcoded for initial setup
          role: 'owner'
        });
        console.log('👑 Default Owner user created (owner@rentalapp.com / password123)');
      }
    });

    return masterConnection;
  } catch (err) {
    console.error('Master DB Init Error:', err);
    process.exit(1);
  }
};

/**
 * Helper to get the authenticated Tenant Database Connection dynamically
 * by utilizing useDb() which reuses the master connection pool sockets.
 */
const getTenantDB = async (tenantId) => {
  if (!masterConnection) {
    await connectMasterDB();
  }

  const Tenant = masterConnection.model('Tenant');
  
  // Find tenant by ID
  const tenantData = await Tenant.findOne({ tenantId, status: 'active' });

  if (!tenantData) {
    throw new Error('Tenant not found or inactive');
  }

  // Switch to the specific tenant's database leveraging the existing connection pool (useCache:true is vital for performance)
  const tenantConnection = masterConnection.useDb(tenantData.dbName, { useCache: true });
  
  // Here we would attach the tenant's models to this specific connection
  // We'll lazy load models to avoid circular dependencies
  require('../utils/attachModels')(tenantConnection);

  return tenantConnection;
};

module.exports = {
  connectMasterDB,
  getTenantDB,
};
