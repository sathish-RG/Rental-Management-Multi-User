const { getTenantDB } = require('../config/dbManager');
const { tenantStorage } = require('../utils/tenantContext');

/**
 * Middleware to intercept API requests, extract tenant identification, 
 * and attach the active database connection to req.tenantDb
 */
const tenantIdentification = async (req, res, next) => {
  const tenantId = req.headers['x-tenant-id'] || req.query.tenantId;

  if (!tenantId) {
    return res.status(400).json({ 
      success: false, 
      message: 'Tenant ID is required for this request' 
    });
  }

  try {
    const tenantConnection = await getTenantDB(tenantId);
    
    // Attach to req as primary reference
    req.tenantDb = tenantConnection;
    
    // Run the rest of the middleware chain within the ALS context
    tenantStorage.run(tenantConnection, () => {
      next();
    });
  } catch (err) {
    console.error(`[TenantMiddleware] Failed for tenantId="${tenantId}" | Error: ${err.message}`);
    return res.status(404).json({ 
      success: false, 
      message: `Tenant not found or inactive. (Received: "${tenantId}")` 
    });
  }
};

module.exports = tenantIdentification;
