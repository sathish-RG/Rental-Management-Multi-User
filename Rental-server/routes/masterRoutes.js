const express = require('express');
const router = express.Router();
const masterController = require('../controllers/masterController');
const { protectMaster } = require('../middlewares/masterAuthMiddleware');

// Owner Authentication
router.post('/login', masterController.ownerLogin);

// Tenant Management (Protected by Master Auth)
router.get('/tenants', protectMaster, masterController.getAllTenants);
router.get('/tenants/:tenantId/details', protectMaster, masterController.getTenantDetails);
router.post('/tenants', protectMaster, masterController.createTenant);
router.patch('/tenants/:tenantId/status', protectMaster, masterController.toggleTenantStatus);
router.put('/tenants/:tenantId', protectMaster, masterController.updateTenant);
router.post('/tenants/:tenantId/superadmin', protectMaster, masterController.createTenantSuperAdmin);
router.put('/tenants/:tenantId/users/:userId/password', protectMaster, masterController.changeTenantUserPassword);

// Feature Module Management (Protected by Master Auth)
router.get('/tenants/:tenantId/modules', protectMaster, masterController.getTenantModules);
router.put('/tenants/:tenantId/modules', protectMaster, masterController.updateTenantModules);

module.exports = router;

