// This utility accepts a dynamically created tenant Mongoose connection
// and attaches all the business models to it.

// Note: To prevent Memory Leaks and compilation errors, we only attach
// the schema if it hasn't been compiled on this connection yet.

const attachModels = (connection) => {
  // If models are already compiled for this connection, return early
  if (connection.models && Object.keys(connection.models).length > 0) {
    return;
  }

  // Import all models (which now export their schemas via the Proxy)
  const models = {
    'User': require('../models/User'),
    'RentalCustomer': require('../models/RentalCustomer'),
    'CustomerServiceJob': require('../models/CustomerServiceJob'),
    'Product': require('../models/Product'),
    'Category': require('../models/Category'),
    'Rental': require('../models/Rental'),
    'RentalProduct': require('../models/RentalProduct'),
    'Bill': require('../models/Bill'),
    'Customer': require('../models/Customer'),
    'Supplier': require('../models/Supplier'),
    'Inward': require('../models/Inward'),
    'Purchase': require('../models/Purchase'),
    'ProductBatch': require('../models/ProductBatch'),
    'ProductItem': require('../models/ProductItem'),
    'RentalInventoryItem': require('../models/RentalInventoryItem'),
    'RentalInward': require('../models/RentalInward'),
    'RentalSupplier': require('../models/RentalSupplier'),
    'RentalCategory': require('../models/RentalCategory'),
    'Accessory': require('../models/Accessory'),
    'AccessoryInward': require('../models/AccessoryInward'),
    'ServiceRecord': require('../models/ServiceRecord'),
    'ServiceAlert': require('../models/ServiceAlert'),
    'PaymentAccount': require('../models/PaymentAccount'),
    'Notification': require('../models/Notification'),
    'NotificationSetting': require('../models/NotificationSetting'),
  };

  // Register them against the tenant's connection pool
  Object.entries(models).forEach(([name, modelProxy]) => {
    if (connection.models[name]) return;
    
    const schema = modelProxy.schema;
    if (schema) {
      try {
        connection.model(name, schema);
      } catch (e) {
        console.warn(`[AttachModels] Failed to register ${name}:`, e.message);
      }
    }
  });
};

module.exports = attachModels;
