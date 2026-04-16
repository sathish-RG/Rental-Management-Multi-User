const jwt = require('jsonwebtoken');
const { connectMasterDB, getTenantDB } = require('../config/dbManager');
const { tenantStorage } = require('../utils/tenantContext');
const User = require('../models/User');
const Customer = require('../models/Customer');
const Bill = require('../models/Bill');
const Rental = require('../models/Rental');
const Product = require('../models/Product');
const CustomerServiceJob = require('../models/CustomerServiceJob');
const { ALL_MODULES } = require('../models/Tenant');

// Generate JWT for master owner
const generateMasterToken = (id) => {
  return jwt.sign({ id, role: 'owner' }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

const getMasterModels = async () => {
  const masterDb = await connectMasterDB();
  return {
    MasterUser: masterDb.model('MasterUser'),
    Tenant: masterDb.model('Tenant')
  };
};

/**
 * Owner Login
 */
exports.ownerLogin = async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const { MasterUser } = await getMasterModels();
    const owner = await MasterUser.findOne({ email });

    if (owner && (await owner.matchPassword(password))) {
      // Create token
      const token = generateMasterToken(owner._id);

      // Set explicit httpOnly cookie
      res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', 
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // for localhost dev vs live
        maxAge: 7 * 24 * 60 * 60 * 1000 // 7 Days
      });

      res.status(200).json({
        success: true,
        user: {
          _id: owner._id,
          username: owner.username,
          email: owner.email,
          role: owner.role
        },
        token
      });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

/**
 * Get All Tenants (Customers)
 */
exports.getAllTenants = async (req, res) => {
  try {
    const { Tenant } = await getMasterModels();
    const tenants = await Tenant.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, tenants });
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching tenants' });
  }
};

/**
 * Create a new Tenant / Provision DB
 */
exports.createTenant = async (req, res) => {
  let { name, tenantId, dbName, adminUsername, adminEmail, adminPassword, enabledModules } = req.body;

  try {
    const { Tenant } = await getMasterModels();
    
    // Convert to strict snake_case for dbName if not provided
    if (!dbName) {
      dbName = `tenant_${tenantId.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
    }

    // Check if tenant exists
    const existing = await Tenant.findOne({ $or: [{ tenantId }, { dbName }] });
    if (existing) {
      return res.status(400).json({ message: "Tenant ID or Database Name already in use." });
    }

    const newTenant = await Tenant.create({
      name,
      tenantId,
      dbName,
      enabledModules,
      status: 'active'
    });

    // Provision initial Super Admin if credentials were provided
    if (adminUsername && adminEmail && adminPassword) {
      try {
        const tenantConnection = await getTenantDB(tenantId);
        
        await new Promise((resolve, reject) => {
          tenantStorage.run(tenantConnection, async () => {
             try {
               const newAdmin = new User({
                 username: adminUsername,
                 email: adminEmail,
                 password: adminPassword,
                 role: 'superadmin'
               });
               await newAdmin.save();
               resolve();
             } catch (err) {
               console.error('Superadmin seeding error inside tenant context:', err);
               reject(err);
             }
          });
        });
      } catch (adminErr) {
        console.error('Failed to provision initial superadmin for tenant DB:', adminErr);
      }
    }

    res.status(201).json({
      success: true,
      message: 'New Workspace/Tenant provisioned successfully',
      tenant: newTenant
    });
  } catch (err) {
    console.error('Tenant DB Creation Error:', err);
    res.status(500).json({ message: 'Failed to create tenant', error: err.message });
  }
};

/**
 * Suspend/Activate Tenant
 */
exports.toggleTenantStatus = async (req, res) => {
  const { tenantId } = req.params;
  const { status } = req.body; // 'active' or 'suspended'

  if (!['active', 'suspended'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  try {
    const { Tenant } = await getMasterModels();
    const updated = await Tenant.findOneAndUpdate(
      { tenantId },
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    res.status(200).json({ success: true, tenant: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error updating tenant' });
  }
};

/**
 * Update Tenant Details (Organization Name Only)
 */
exports.updateTenant = async (req, res) => {
  const { tenantId } = req.params;
  const { name } = req.body;

  if (!name || name.trim() === '') {
    return res.status(400).json({ message: 'Organization name is required' });
  }

  try {
    const { Tenant } = await getMasterModels();
    const updated = await Tenant.findOneAndUpdate(
      { tenantId },
      { name },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    res.status(200).json({ success: true, message: 'Tenant updated successfully', tenant: updated });
  } catch (err) {
    res.status(500).json({ message: 'Server error updating tenant' });
  }
};

/**
 * Create Additional Super Admin for an existing tenant
 */
exports.createTenantSuperAdmin = async (req, res) => {
  const { tenantId } = req.params;
  const { adminUsername, adminEmail, adminPassword } = req.body;

  if (!adminUsername || !adminEmail || !adminPassword) {
    return res.status(400).json({ message: 'All admin fields are required' });
  }

  try {
    const { Tenant } = await getMasterModels();
    const existingTenant = await Tenant.findOne({ tenantId });
    if (!existingTenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    const tenantConnection = await getTenantDB(tenantId);
    
    await new Promise((resolve, reject) => {
      tenantStorage.run(tenantConnection, async () => {
         try {
           const duplicateUser = await User.findOne({
             $or: [{ email: adminEmail }, { username: adminUsername }]
           });

           if (duplicateUser) {
             return reject(new Error('Username or email already exists in this organization'));
           }

           const newAdmin = new User({
             username: adminUsername,
             email: adminEmail,
             password: adminPassword,
             role: 'superadmin'
           });
           await newAdmin.save();
           resolve();
         } catch (err) {
           console.error('Superadmin additional creation error:', err);
           reject(err);
         }
      });
    });

    res.status(201).json({ success: true, message: 'Superadmin created successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message || 'Server error creating superadmin' });
  }
};

/**
 * Get enabled modules for a tenant
 */
exports.getTenantModules = async (req, res) => {
  const { tenantId } = req.params;
  try {
    const { Tenant } = await getMasterModels();
    const tenant = await Tenant.findOne({ tenantId });
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    res.status(200).json({
      success: true,
      tenantId: tenant.tenantId,
      name: tenant.name,
      enabledModules: tenant.enabledModules,
      allModules: ALL_MODULES
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching modules', error: err.message });
  }
};

/**
 * Update enabled modules for a tenant (Owner only)
 */
exports.updateTenantModules = async (req, res) => {
  const { tenantId } = req.params;
  const { enabledModules } = req.body;
  console.log(`[updateTenantModules] Updating features for tenant ${tenantId}. Requested:`, enabledModules);

  if (!Array.isArray(enabledModules)) {
    return res.status(400).json({ message: 'enabledModules must be an array' });
  }

  // Validate all module keys
  const invalidModules = enabledModules.filter(m => !ALL_MODULES.includes(m));
  if (invalidModules.length > 0) {
    console.warn(`[updateTenantModules] Rejecting update for ${tenantId}. Invalid keys:`, invalidModules);
    console.log('[updateTenantModules] Valid keys are:', ALL_MODULES);
    return res.status(400).json({ message: `Invalid module keys: ${invalidModules.join(', ')}` });
  }

  try {
    const { Tenant } = await getMasterModels();
    const updated = await Tenant.findOneAndUpdate(
      { tenantId },
      { enabledModules },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Feature modules updated successfully',
      enabledModules: updated.enabledModules
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error updating modules', error: err.message });
  }
};

/**
 * Get Full Tenant Details (Master Settings + Tenant DB Stats)
 */
exports.getTenantDetails = async (req, res) => {
  const { tenantId } = req.params;

  try {
    const { Tenant } = await getMasterModels();
    const tenant = await Tenant.findOne({ tenantId });
    
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    let stats = {
      users: 0,
      customers: 0,
      bills: 0,
      rentals: 0,
      activeRentals: 0,
      products: 0,
      serviceJobs: 0,
      pendingServiceJobs: 0
    };
    let usersList = [];

    try {
      const tenantConnection = await getTenantDB(tenantId);
      await new Promise((resolve, reject) => {
        tenantStorage.run(tenantConnection, async () => {
           try {
             usersList = await User.find({}, '-password').sort({ createdAt: -1 });
             stats.users = usersList.length;
             stats.customers = await Customer.countDocuments() || 0;
             stats.bills = await Bill.countDocuments() || 0;
             stats.rentals = await Rental.countDocuments() || 0;
             stats.activeRentals = await Rental.countDocuments({ status: 'active' }) || 0;
             stats.products = await Product.countDocuments() || 0;
             stats.serviceJobs = await CustomerServiceJob.countDocuments() || 0;
             stats.pendingServiceJobs = await CustomerServiceJob.countDocuments({ jobStatus: 'awaiting_approval' }) || 0;
             resolve();
           } catch (err) {
             console.error('Tenant Context Stat Query Error:', err);
             // resolve anyway with zeros
             resolve();
           }
        });
      });
    } catch (dbErr) {
      console.error('Could not connect to tenant DB to get stats:', dbErr);
    }

    res.status(200).json({
      success: true,
      tenantDetails: tenant,
      stats,
      usersList
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching tenant details', error: err.message });
  }
};

/**
 * Change a tenant user's password
 */
exports.changeTenantUserPassword = async (req, res) => {
  const { tenantId, userId } = req.params;
  const { newPassword } = req.body;

  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  try {
    const { Tenant } = await getMasterModels();
    const existingTenant = await Tenant.findOne({ tenantId });
    if (!existingTenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }

    const tenantConnection = await getTenantDB(tenantId);
    let success = false;
    
    await new Promise((resolve, reject) => {
      tenantStorage.run(tenantConnection, async () => {
         try {
           const user = await User.findById(userId);
           if (!user) {
             return reject(new Error('User not found in tenant database'));
           }
           user.password = newPassword;
           await user.save();
           success = true;
           resolve();
         } catch (err) {
           reject(err);
         }
      });
    });

    if (success) {
      res.status(200).json({ success: true, message: 'User password updated successfully' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message || 'Server error updating password' });
  }
};
