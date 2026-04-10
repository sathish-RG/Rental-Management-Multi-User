const RentalProduct = require('../models/RentalProduct');
const RentalCategory = require('../models/RentalCategory');

const RentalInventoryItem = require('../models/RentalInventoryItem');

// Create rental product
exports.createRentalProduct = async (req, res) => {
    try {
        const { 
            name, description, category, rentalRate, images, specifications,
            serviceInterval, lastServiceDate, serviceAlertDays 
        } = req.body;

        // Validate category if provided
        if (category) {
            const categoryDoc = await RentalCategory.findById(category);
            if (!categoryDoc) {
                return res.status(404).json({ message: 'Rental category not found' });
            }
        }

        const rentalProduct = new RentalProduct({
            name,
            description,
            category,
            rentalRate,
            images: images || [],
            specifications: specifications || {},
            serviceInterval: serviceInterval || null,
            lastServiceDate: lastServiceDate || null,
            serviceAlertDays: serviceAlertDays || 7,
            createdBy: req.user._id
        });

        await rentalProduct.save();
        await rentalProduct.populate('category');
        await rentalProduct.populate('createdBy', 'username');

        res.status(201).json({
            message: 'Rental product created successfully',
            rentalProduct
        });
    } catch (err) {
        console.error('Error creating rental product:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Get all rental products
exports.getAllRentalProducts = async (req, res) => {
    try {
        const { page = 1, limit = 10, category, status, search, ownershipType } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);

        const filter = {};
        if (category) filter.category = category;
        if (status) filter.status = status;
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }

        // If ownershipType filter is applied, we need to find products that have items of that type
        if (ownershipType) {
            const productIdsWithOwnership = await RentalInventoryItem.distinct('rentalProductId', {
                ownershipType: ownershipType
            });
            filter._id = { $in: productIdsWithOwnership };
        }

        // Get total count for pagination
        const total = await RentalProduct.countDocuments(filter);

        // Fetch paginated products
        const rentalProductsDocs = await RentalProduct.find(filter)
            .populate('category', 'name')
            .populate('createdBy', 'username')
            .limit(limitNum)
            .skip((pageNum - 1) * limitNum)
            .sort({ createdAt: -1 })
            .lean();

        // Calculate available quantity for each product
        const rentalProducts = await Promise.all(rentalProductsDocs.map(async (product) => {
            const itemFilter = {
                rentalProductId: product._id,
                status: 'available'
            };

            // If ownership type is specified, we only count available items of that type
            if (ownershipType) {
                itemFilter.ownershipType = ownershipType;
            }

            const availableCount = await RentalInventoryItem.countDocuments(itemFilter);
            return { ...product, availableQuantity: availableCount };
        }));

        res.status(200).json({
            rentalProducts,
            totalPages: Math.ceil(total / limitNum),
            currentPage: pageNum,
            total
        });
    } catch (err) {
        console.error('Error fetching rental products:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Get rental product by ID
exports.getRentalProductById = async (req, res) => {
    try {
        const rentalProduct = await RentalProduct.findById(req.params.id)
            .populate('category')
            .populate('createdBy', 'username');

        if (!rentalProduct) {
            return res.status(404).json({ message: 'Rental product not found' });
        }

        res.status(200).json(rentalProduct);
    } catch (err) {
        console.error('Error fetching rental product:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Update rental product
exports.updateRentalProduct = async (req, res) => {
    try {
        const { 
            name, description, category, rentalRate, images, specifications, status,
            serviceInterval, lastServiceDate, serviceAlertDays 
        } = req.body;

        const rentalProduct = await RentalProduct.findById(req.params.id);
        if (!rentalProduct) {
            return res.status(404).json({ message: 'Rental product not found' });
        }

        // Validate category if provided
        if (category) {
            const categoryDoc = await RentalCategory.findById(category);
            if (!categoryDoc) {
                return res.status(404).json({ message: 'Rental category not found' });
            }
        }

        if (name) rentalProduct.name = name;
        if (description !== undefined) rentalProduct.description = description;
        if (category !== undefined) rentalProduct.category = category;
        if (rentalRate) rentalProduct.rentalRate = rentalRate;
        if (images) rentalProduct.images = images;
        if (specifications) rentalProduct.specifications = specifications;
        if (status) rentalProduct.status = status;
        if (serviceInterval !== undefined) rentalProduct.serviceInterval = serviceInterval;
        if (lastServiceDate !== undefined) rentalProduct.lastServiceDate = lastServiceDate;
        if (serviceAlertDays !== undefined) rentalProduct.serviceAlertDays = serviceAlertDays;

        await rentalProduct.save();
        await rentalProduct.populate('category');
        await rentalProduct.populate('createdBy', 'username');

        res.status(200).json({
            message: 'Rental product updated successfully',
            rentalProduct
        });
    } catch (err) {
        console.error('Error updating rental product:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

// Delete rental product
exports.deleteRentalProduct = async (req, res) => {
    try {
        const rentalProduct = await RentalProduct.findByIdAndDelete(req.params.id);

        if (!rentalProduct) {
            return res.status(404).json({ message: 'Rental product not found' });
        }

        res.status(200).json({ message: 'Rental product deleted successfully' });
    } catch (err) {
        console.error('Error deleting rental product:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
