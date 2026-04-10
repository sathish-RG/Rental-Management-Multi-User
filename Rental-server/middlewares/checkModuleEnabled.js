const { connectMasterDB } = require('../config/dbManager');

/**
 * checkModuleEnabled(moduleName | [module1, module2, ...])
 * Blocks the request with 403 if NONE of the specified modules are enabled for the tenant.
 * Pass an array to allow access when ANY one module is enabled (OR logic).
 */
const checkModuleEnabled = (moduleOrModules) => async (req, res, next) => {
  // Normalise to an array so we can support both single and OR-list usage
  const required = Array.isArray(moduleOrModules) ? moduleOrModules : [moduleOrModules];

  try {
    const tenantId = req.headers['x-tenant-id'] || req.query.tenantId;
    if (!tenantId) {
      return res.status(400).json({ message: 'Tenant ID is required for this route' });
    }

    const masterDb = await connectMasterDB();
    const Tenant = masterDb.model('Tenant');
    const tenant = await Tenant.findOne({ tenantId });

    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    // Allow if ANY of the required modules is enabled (OR logic)
    const hasAny = required.some(m => tenant.enabledModules && tenant.enabledModules.includes(m));
    if (!hasAny) {
      return res.status(403).json({ 
        message: 'This feature is not enabled for your plan.',
        code: 'FEATURE_DISABLED'
      });
    }

    next();
  } catch (err) {
    console.error(`Check module error [${required.join('|')}]:`, err);
    res.status(500).json({ message: 'Server error checking module access' });
  }
};

module.exports = checkModuleEnabled;
