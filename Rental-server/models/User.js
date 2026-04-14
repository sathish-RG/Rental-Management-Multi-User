const mongoose = require('mongoose');
const { getTenantModel } = require('../utils/tenantContext');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["superadmin", "staff"],
    default: "staff",
  },
  status: {
    type: String,
    enum: ["active", "inactive", "suspended"],
    default: "active"
  },
  failedLoginAttempts: {
    type: Number,
    default: 0
  },
  lastFailedLogin: {
    type: Date,
    default: null
  }
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Method to compare password
userSchema.methods.matchPassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

// --- TENANT PROXY --- 
const UserProxy = new Proxy(function() {}, {
  construct(target, args) {
    const Model = getTenantModel('User', userSchema, undefined);
    return new Model(...args);
  },
  get(target, prop) {
    if (prop === 'schema') return userSchema;
    const Model = getTenantModel('User', userSchema, undefined);
    return typeof Model[prop] === 'function' ? Model[prop].bind(Model) : Model[prop];
  }
});

UserProxy.schema = userSchema;
module.exports = UserProxy;
