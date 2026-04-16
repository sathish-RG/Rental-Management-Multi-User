const mongoose = require('mongoose');
const { getTenantModel } = require('../utils/tenantContext');

const serviceCustomerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        trim: true,
        lowercase: true
    },
    phone: {
        type: String,
        required: true,
        trim: true
    },
    alternativePhone: {
        type: String,
        trim: true
    },
    address: {
        street: String,
        city: String,
        state: String,
        zipCode: String,
        country: String
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'blocked'],
        default: 'active'
    },
    notes: {
        type: String
    },
    totalJobs: {
        type: Number,
        default: 0
    },
    totalSpent: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// --- TENANT PROXY --- 
const ServiceCustomerProxy = new Proxy(function() {}, {
  construct(target, args) {
    const Model = getTenantModel('ServiceCustomer', serviceCustomerSchema, undefined);
    return new Model(...args);
  },
  get(target, prop) {
    if (prop === 'schema') return serviceCustomerSchema;
    const Model = getTenantModel('ServiceCustomer', serviceCustomerSchema, undefined);
    return typeof Model[prop] === 'function' ? Model[prop].bind(Model) : Model[prop];
  }
});

ServiceCustomerProxy.schema = serviceCustomerSchema;
module.exports = ServiceCustomerProxy;
