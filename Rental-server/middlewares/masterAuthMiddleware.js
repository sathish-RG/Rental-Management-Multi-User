const jwt = require('jsonwebtoken');
const { connectMasterDB } = require('../config/dbManager');

/**
 * Middleware to verify a user is authenticated against the MASTER database
 * and has the 'owner' role.
 */
const protectMaster = async (req, res, next) => {
  let token;
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required for Master Admin' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Connect to Master DB
    const masterDb = await connectMasterDB();
    const MasterUser = masterDb.model('MasterUser');

    // Find the owner user
    const user = await MasterUser.findById(decoded.id).select('-password');
    if (!user || user.status !== 'active' || user.role !== 'owner') {
      return res.status(403).json({ success: false, message: 'Not authorized as Master Owner' });
    }

    req.owner = user;
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Invalid or expired master token' });
  }
};

module.exports = { protectMaster };
