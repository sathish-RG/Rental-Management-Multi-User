const mongoose = require('mongoose');
const { getTenantModel } = require('../utils/tenantContext');

const rentalSupplierSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    contactPerson: {
        type: String,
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
    address: {
        street: String,
        city: String,
        state: String,
        zipCode: String,
        country: String
    },
    gst: {
        type: String,
        trim: true
    },
    notes: {
        type: String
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
const RentalSupplierProxy = new Proxy(function() {}, {

  construct(target, args) {
    const Model = getTenantModel('RentalSupplier', rentalSupplierSchema, undefined);
    return new Model(...args);
  },
  get(target, prop) {
    if (prop === 'schema') return rentalSupplierSchema;

    const Model = getTenantModel('RentalSupplier', rentalSupplierSchema, undefined);
    return typeof Model[prop] === 'function' ? Model[prop].bind(Model) : Model[prop];
  }

});

RentalSupplierProxy.schema = rentalSupplierSchema;
module.exports = RentalSupplierProxy;
