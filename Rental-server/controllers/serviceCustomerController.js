const ServiceCustomer = require('../models/ServiceCustomer');

// Create a new service customer
exports.createServiceCustomer = async (req, res) => {
    try {
        const { name, phone } = req.body;

        // Basic validation
        if (!name || !phone) {
            return res.status(400).json({ message: 'Name and phone are required' });
        }

        // Check for duplicate phone (optional, but good for data integrity)
        const existing = await ServiceCustomer.findOne({ phone });
        if (existing) {
            return res.status(400).json({ message: 'A customer with this phone number already exists' });
        }

        const customer = new ServiceCustomer(req.body);
        await customer.save();

        res.status(201).json({
            message: 'Service customer created successfully',
            customer
        });
    } catch (err) {
        console.error('Error creating service customer:', err);
        res.status(500).json({
            message: 'Failed to create service customer',
            error: err.message
        });
    }
};

// Get all service customers with filters and pagination
exports.getAllServiceCustomers = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            search,
            status
        } = req.query;

        const query = {};

        if (status) query.status = status;

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;

        const [serviceCustomers, total] = await Promise.all([
            ServiceCustomer.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            ServiceCustomer.countDocuments(query)
        ]);

        res.status(200).json({
            serviceCustomers,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit),
                limit: parseInt(limit)
            }
        });
    } catch (err) {
        console.error('Error fetching service customers:', err);
        res.status(500).json({
            message: 'Failed to fetch service customers',
            error: err.message
        });
    }
};

// Get service customer by ID
exports.getServiceCustomerById = async (req, res) => {
    try {
        const customer = await ServiceCustomer.findById(req.params.id);

        if (!customer) {
            return res.status(404).json({ message: 'Service customer not found' });
        }

        res.status(200).json({ customer });
    } catch (err) {
        console.error('Error fetching service customer:', err);
        res.status(500).json({
            message: 'Failed to fetch service customer',
            error: err.message
        });
    }
};

// Update service customer
exports.updateServiceCustomer = async (req, res) => {
    try {
        const customer = await ServiceCustomer.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!customer) {
            return res.status(404).json({ message: 'Service customer not found' });
        }

        res.status(200).json({
            message: 'Service customer updated successfully',
            customer
        });
    } catch (err) {
        console.error('Error updating service customer:', err);
        res.status(500).json({
            message: 'Failed to update service customer',
            error: err.message
        });
    }
};

// Delete service customer
exports.deleteServiceCustomer = async (req, res) => {
    try {
        const customer = await ServiceCustomer.findByIdAndDelete(req.params.id);

        if (!customer) {
            return res.status(404).json({ message: 'Service customer not found' });
        }

        res.status(200).json({ message: 'Service customer deleted successfully' });
    } catch (err) {
        console.error('Error deleting service customer:', err);
        res.status(500).json({
            message: 'Failed to delete service customer',
            error: err.message
        });
    }
};
