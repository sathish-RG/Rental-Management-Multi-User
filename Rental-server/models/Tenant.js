const mongoose = require('mongoose');

// This model strictly belongs to the MASTER database connection, 
// not the tenant databases.

// All possible feature module keys
const ALL_MODULES = [
  'rentals_core',          // New Rental, Active Rentals, Return, Billing History
  'rental_products',       // Rental Products, Items, Inward, Categories
  'rental_suppliers',      // Rental Suppliers, Vendor Reports
  'rental_customers',      // Rental Customers management
  'accessories',           // Accessories management & selling
  'product_sales',         // Product catalog, Bills, Sales Customers
  'purchase_inward',       // Purchase orders & Inward stock
  'service_maintenance',   // Service Records & Alerts
  'service_repair',        // Customer-owned repair jobs
  'payment_accounts',      // Payment Accounts management
  'reports_analytics',     // Reports & Analytics
];

const tenantSchema = new mongoose.Schema({
  tenantId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
    index: true
  },
  name: {
    type: String,
    required: true
  },
  dbName: {
    type: String,
    required: true,
    unique: true,
    // E.g., tenant_abc_rentals
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'suspended'],
    default: 'active'
  },
  // Feature flags: owner controls which modules each tenant can access
  enabledModules: {
    type: [String],
    default: ALL_MODULES, // All modules ON by default for new tenants
    validate: {
      validator: (modules) => modules.every(m => ALL_MODULES.includes(m)),
      message: 'Invalid module key provided'
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// We DO NOT export a compiled model. 
// Instead, we export the schema and let the dbManager compile it against the master connection.
module.exports = tenantSchema;
module.exports.ALL_MODULES = ALL_MODULES;
