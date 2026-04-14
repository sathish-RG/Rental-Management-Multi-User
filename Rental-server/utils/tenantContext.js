const { AsyncLocalStorage } = require('async_hooks');
const { connectMasterDB, getTenantDB } = require('../config/dbManager');

// We use AsyncLocalStorage to pass the active tenant database 
// connection down through the call stack without having to pass 
// it as a parameter manually to every single model call.
const tenantStorage = new AsyncLocalStorage();

/**
 * Gets the current active Tenant DB connection from the request context.
 */
const getTenantConnection = () => {
  const connection = tenantStorage.getStore();
  if (!connection) {
    // Some endpoints may not require a tenant DB (like standard public routes)
    // but we throw an error in the proxy if a DB action is attempted.
    console.warn(`⚠️ Mongoose invoked without active Tenant Context!`);
  }
  return connection;
};

/**
 * Helper to dynamically compile or retrieve a schema from the active tenant
 */
const getTenantModel = (modelName, schema, collectionName) => {
  const connection = getTenantConnection();
  if (!connection) {
    // If there's no connection context, Mongoose requires a global model or throws.
    // We log detailed info to help debug why the context was lost.
    const errorMsg = `Attempted to query model '${modelName}' outside a tenant context. ` +
                     `This usually happens when an async operation loses its AsyncLocalStorage state.`;
    console.error(`❌ [TenantContext Error] ${errorMsg}`);
    throw new Error(errorMsg);
  }

  // Model might already be compiled on this specific tenant's connection cache
  if (connection.models && connection.models[modelName]) {
    return connection.models[modelName];
  }

  // Otherwise, compile it against the tenant's connection pool
  return connection.model(modelName, schema, collectionName);
};

/**
 * Runs a background job function iteratively across all active customer databases.
 * Used for scheduled cron tasks like notifications or service alerts.
 */
const runOnAllTenants = async (jobFn) => {
  try {
    const masterDb = await connectMasterDB();
    const Tenant = masterDb.model('Tenant');
    const activeTenants = await Tenant.find({ status: 'active' });

    console.log(`[Multi-Tenant Jobs] Executing job across ${activeTenants.length} tenants...`);

    for (const tenant of activeTenants) {
      try {
        const tenantConnection = await getTenantDB(tenant.tenantId);
        
        // Wrap the job strictly in the tenant's memory context 
        await new Promise((resolve, reject) => {
          tenantStorage.run(tenantConnection, async () => {
             try {
               await jobFn();
               resolve();
             } catch (err) {
               reject(err);
             }
          });
        });

      } catch (err) {
        console.error(`[Multi-Tenant Jobs] Failed job on Tenant ${tenant.tenantId}:`, err);
      }
    }
  } catch (err) {
    console.error(`[Multi-Tenant Jobs] Global master DB job fetch error:`, err);
  }
};

module.exports = {
  tenantStorage,
  getTenantConnection,
  getTenantModel,
  runOnAllTenants
};
