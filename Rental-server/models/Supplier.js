// models/Supplier.js
const mongoose = require('mongoose');
const { getTenantModel } = require('../utils/tenantContext');

const supplierSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  contactPerson: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  products: [{
    type: String,
    trim: true
  }],
  status: {
    type: String,
    enum: ['active', 'inactive', 'pending'],
    default: 'active'
  },
  paymentTerms: {
    type: String,
    default: 'Net 30'
  },
  notes: {
    type: String,
    trim: true
  }
}, {
  timestamps: true
});

// Index for better search performance
supplierSchema.index({ name: 1, email: 1 });


// --- TENANT PROXY --- 
const SupplierProxy = new Proxy(function() {}, {

  construct(target, args) {
    const Model = getTenantModel('Supplier', supplierSchema, undefined);
    return new Model(...args);
  },
  get(target, prop) {
    if (prop === 'schema') return supplierSchema;

    const Model = getTenantModel('Supplier', supplierSchema, undefined);
    return typeof Model[prop] === 'function' ? Model[prop].bind(Model) : Model[prop];
  }

});

SupplierProxy.schema = supplierSchema;
module.exports = SupplierProxy;
