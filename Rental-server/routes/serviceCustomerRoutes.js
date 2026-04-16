const express = require('express');
const router = express.Router();
const serviceCustomerController = require('../controllers/serviceCustomerController');
const { protect, allowRoles } = require('../middlewares/authMiddlewares');

// All routes are protected and require superadmin/staff
router.use(protect);
router.use(allowRoles('superadmin', 'staff'));

router.route('/')
    .get(serviceCustomerController.getAllServiceCustomers)
    .post(serviceCustomerController.createServiceCustomer);

router.route('/:id')
    .get(serviceCustomerController.getServiceCustomerById)
    .put(serviceCustomerController.updateServiceCustomer)
    .delete(serviceCustomerController.deleteServiceCustomer);

module.exports = router;
