const { getTenantDB } = require('../config/dbManager');
const { tenantStorage } = require('../utils/tenantContext');

/**
 * Middleware to intercept API requests, extract tenant identification, 
 * and attach the active database connection to req.tenantDb
 */
const tenantIdentification = async (req, res, next) => {
  // Typical standard is passing 'x-tenant-id' header from the frontend Axios
  const tenantId = req.headers['x-tenant-id'] || req.query.tenantId;

  if (!tenantId) {
    // Some routes like superadmin backoffice or public site might not need a tenant DB
    // But for most API routes, it's required.
    return res.status(400).json({ 
      success: false, 
      message: 'Tenant ID is required for this request' 
    });
  }

  try {
    // Utilize our DB manager to fetch the cached tenant DB connection
    const tenantConnection = await getTenantDB(tenantId);
    
    // Attach the connection to the request object so downstream controllers can use it
    req.tenantDb = tenantConnection;
    
    // Provide the DB connection to any nested async operations globally
    tenantStorage.run(tenantConnection, () => {
      next();
    });
  } catch (err) {
    console.error(`[TenantMiddleware] Failed for tenantId="${tenantId}" | Error: ${err.message}`);
    return res.status(404).json({ 
      success: false, 
      message: `Tenant not found or inactive. Please check your Organization Code. (Received: "${tenantId}")` 
    });
  }
};

module.exports = tenantIdentification;
