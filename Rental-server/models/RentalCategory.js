const mongoose = require('mongoose');
const { getTenantModel } = require('../utils/tenantContext');

const rentalCategorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    }
}, {
    timestamps: true
});

// --- TENANT PROXY --- 
module.exports = new Proxy(function() {}, {
  construct(target, args) {
    const Model = getTenantModel('RentalCategory', rentalCategorySchema, undefined);
    return new Model(...args);
  },
  get(target, prop) {
    const Model = getTenantModel('RentalCategory', rentalCategorySchema, undefined);
    return typeof Model[prop] === 'function' ? Model[prop].bind(Model) : Model[prop];
  }
});
