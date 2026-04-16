const CustomerServiceJob = require('../models/CustomerServiceJob');
const ServiceCustomer = require('../models/ServiceCustomer');
const User = require('../models/User');

// Create a new service job
exports.createJob = async (req, res) => {
    try {
        const jobData = {
            ...req.body,
            createdBy: req.user._id
        };

        // If customerId is an empty string (walk-in), remove it to prevent casting errors
        if (jobData.customerId === '') {
            delete jobData.customerId;
        }

        const job = new CustomerServiceJob(jobData);
        await job.save();

        res.status(201).json({
            message: 'Service job created successfully',
            job
        });
    } catch (err) {
        console.error('❌ Error creating service job:', err);
        res.status(500).json({
            message: 'Failed to create service job',
            error: `${err.name}: ${err.message}`
        });
    }
};

// Get all service jobs with filters
exports.getJobs = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            jobStatus,
            priority,
            startDate,
            endDate,
            customerId,
            search
        } = req.query;

        const query = {};

        if (jobStatus) query.jobStatus = jobStatus;
        if (priority) query.priority = priority;
        if (customerId) query.customerId = customerId;

        if (startDate || endDate) {
            query.receivedDate = {};
            if (startDate) query.receivedDate.$gte = new Date(startDate);
            if (endDate) query.receivedDate.$lte = new Date(endDate);
        }

        if (search) {
            query.$or = [
                { productName: { $regex: search, $options: 'i' } },
                { productModel: { $regex: search, $options: 'i' } },
                { serialNumber: { $regex: search, $options: 'i' } },
                { 'walkInCustomer.name': { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (page - 1) * limit;

        const [jobs, total] = await Promise.all([
            CustomerServiceJob.find(query)
                .populate('customerId', 'name phone email')
                .populate('technicianId', 'username email')
                .populate('createdBy', 'username email')
                .sort({ receivedDate: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            CustomerServiceJob.countDocuments(query)
        ]);

        res.status(200).json({
            jobs,
            pagination: {
                total,
                page: parseInt(page),
                pages: Math.ceil(total / limit),
                limit: parseInt(limit)
            }
        });
    } catch (err) {
        console.error('Error fetching service jobs:', err);
        res.status(500).json({
            message: 'Failed to fetch service jobs',
            error: err.message
        });
    }
};

// Get job by ID
exports.getJobById = async (req, res) => {
    try {
        const job = await CustomerServiceJob.findById(req.params.id)
            .populate('customerId')
            .populate('technicianId', 'username email phone')
            .populate('createdBy', 'username email');

        if (!job) {
            return res.status(404).json({ message: 'Service job not found' });
        }

        res.status(200).json({ job });
    } catch (err) {
        console.error('Error fetching service job:', err);
        res.status(500).json({
            message: 'Failed to fetch service job',
            error: err.message
        });
    }
};

// Update service job
exports.updateJob = async (req, res) => {
    try {
        const job = await CustomerServiceJob.findById(req.params.id);
        if (!job) {
            return res.status(404).json({ message: 'Service job not found' });
        }

        // Add logic for completed/delivered dates when status changes
        if (req.body.jobStatus) {
            if (req.body.jobStatus === 'ready' && job.jobStatus !== 'ready') {
                req.body.completedDate = Date.now();
            } else if (req.body.jobStatus === 'delivered' && job.jobStatus !== 'delivered') {
                req.body.deliveredDate = Date.now();
            }
        }

        const updatedJob = await CustomerServiceJob.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        ).populate('customerId technicianId createdBy');

        res.status(200).json({
            message: 'Service job updated successfully',
            job: updatedJob
        });
    } catch (err) {
        console.error('Error updating service job:', err);
        res.status(500).json({
            message: 'Failed to update service job',
            error: err.message
        });
    }
};

// Update status only
exports.updateJobStatus = async (req, res) => {
    try {
        const { jobStatus } = req.body;
        const job = await CustomerServiceJob.findById(req.params.id);
        
        if (!job) {
            return res.status(404).json({ message: 'Service job not found' });
        }

        // Optional: Prevent advancing from awaiting_approval without isApproved
        if (job.jobStatus === 'awaiting_approval' && jobStatus !== 'awaiting_approval' && !job.isApproved) {
            // If the user is trying to skip approval, we could block it or auto-approve if they are superadmin
            if (req.user.role !== 'superadmin') {
                return res.status(400).json({ message: 'Job requires approval before advancing status' });
            }
        }

        const updateData = { jobStatus };
        if (jobStatus === 'ready') updateData.completedDate = Date.now();
        if (jobStatus === 'delivered') updateData.deliveredDate = Date.now();

        const updatedJob = await CustomerServiceJob.findByIdAndUpdate(
            req.params.id,
            { $set: updateData },
            { new: true }
        ).populate('customerId technicianId');

        res.status(200).json({
            message: `Job status updated to ${jobStatus}`,
            job: updatedJob
        });
    } catch (err) {
        res.status(500).json({ message: 'Failed to update status', error: err.message });
    }
};

// Approve a service job
exports.approveJob = async (req, res) => {
    try {
        if (req.user.role !== 'superadmin') {
            return res.status(403).json({ message: 'Only owners can approve service jobs' });
        }
        const job = await CustomerServiceJob.findById(req.params.id);
        
        if (!job) {
            return res.status(404).json({ message: 'Service job not found' });
        }

        if (job.isApproved) {
            return res.status(400).json({ message: 'Job is already approved' });
        }

        job.isApproved = true;
        job.approvedBy = req.user._id;
        job.approvalDate = Date.now();
        
        // If it was awaiting_approval, move it to diagnosed
        if (job.jobStatus === 'awaiting_approval') {
            job.jobStatus = 'diagnosed';
        }

        await job.save();

        res.status(200).json({
            message: 'Service job approved successfully',
            job: await job.populate('approvedBy', 'username email')
        });
    } catch (err) {
        console.error('Error approving service job:', err);
        res.status(500).json({
            message: 'Failed to approve service job',
            error: err.message
        });
    }
};

// Delete service job
exports.deleteJob = async (req, res) => {
    try {
        const job = await CustomerServiceJob.findByIdAndDelete(req.params.id);
        if (!job) {
            return res.status(404).json({ message: 'Service job not found' });
        }
        res.status(200).json({ message: 'Service job deleted successfully' });
    } catch (err) {
        console.error('Error deleting service job:', err);
        res.status(500).json({
            message: 'Failed to delete service job',
            error: err.message
        });
    }
};

// Get service job stats
exports.getJobStats = async (req, res) => {
    try {
        // Group by status for all jobs
        const stats = await CustomerServiceJob.aggregate([
            {
                $group: {
                    _id: '$jobStatus',
                    count: { $sum: 1 },
                    totalRevenue: { 
                        $sum: { 
                            $cond: [
                                { $or: [{ $eq: ["$jobStatus", "ready"] }, { $eq: ["$jobStatus", "delivered"] }] }, 
                                "$actualCost", 
                                0 
                            ] 
                        } 
                    }
                }
            }
        ]);

        // Count pending approval specifically
        const pendingApprovalCount = await CustomerServiceJob.countDocuments({ isApproved: false });
        
        // Priority stats (all)
        const priorityStats = await CustomerServiceJob.aggregate([
            {
                $group: {
                    _id: '$priority',
                    count: { $sum: 1 }
                }
            }
        ]);

        const totalRevenue = stats.reduce((sum, s) => sum + (s.totalRevenue || 0), 0);
        const totalJobs = stats.reduce((sum, s) => sum + s.count, 0);

        res.status(200).json({
            byStatus: stats,
            byPriority: priorityStats,
            totalJobs,
            totalRevenue,
            pendingApproval: pendingApprovalCount,
            summary: {
                totalJobs,
                totalRevenue,
                pendingApproval: pendingApprovalCount
            }
        });
    } catch (err) {
        console.error('Error calculating job stats:', err);
        res.status(500).json({
            message: 'Failed to calculate stats',
            error: err.message
        });
    }
};

// Get jobs for a specific customer
exports.getCustomerJobs = async (req, res) => {
    try {
        const jobs = await CustomerServiceJob.find({ customerId: req.params.customerId })
            .sort({ receivedDate: -1 });
        res.status(200).json({ jobs });
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch customer jobs', error: err.message });
    }
};
