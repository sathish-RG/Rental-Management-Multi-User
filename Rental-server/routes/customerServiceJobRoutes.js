const express = require('express');
const router = express.Router();
const { protect, allowRoles } = require('../middlewares/authMiddlewares');
const {
    createJob,
    getJobs,
    getJobById,
    updateJob,
    updateJobStatus,
    deleteJob,
    getJobStats,
    getCustomerJobs,
    approveJob
} = require('../controllers/customerServiceJobController');

// All routes require authentication
router.use(protect);

// Service Job CRUD
router.post('/', allowRoles('superadmin', 'staff'), createJob);
router.get('/', allowRoles('superadmin', 'staff'), getJobs);
router.get('/stats', allowRoles('superadmin', 'staff'), getJobStats);
router.get('/:id', allowRoles('superadmin', 'staff'), getJobById);
router.put('/:id', allowRoles('superadmin', 'staff'), updateJob);
router.patch('/:id/status', allowRoles('superadmin', 'staff'), updateJobStatus);
router.patch('/:id/approve', allowRoles('superadmin'), approveJob);
router.delete('/:id', allowRoles('superadmin'), deleteJob);

// Customer specific history
router.get('/customer/:customerId', allowRoles('superadmin', 'staff'), getCustomerJobs);

module.exports = router;
