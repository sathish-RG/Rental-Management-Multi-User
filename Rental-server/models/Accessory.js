const mongoose = require('mongoose');
const { getTenantModel } = require('../utils/tenantContext');

const accessorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    rentalProductId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'RentalProduct',
        required: true
    },
    isRequired: {
        type: Boolean,
        default: false
    },
    replacementCost: {
        type: Number,
        default: 0,
        min: 0
    }
}, {
    timestamps: true
});

// Index for faster queries
accessorySchema.index({ rentalProductId: 1 });

// --- TENANT PROXY --- 
const AccessoryProxy = new Proxy(function() {}, {

  construct(target, args) {
    const Model = getTenantModel('Accessory', accessorySchema, undefined);
    return new Model(...args);
  },
  get(target, prop) {
    if (prop === 'schema') return accessorySchema;

    const Model = getTenantModel('Accessory', accessorySchema, undefined);
    return typeof Model[prop] === 'function' ? Model[prop].bind(Model) : Model[prop];
  }

});

AccessoryProxy.schema = accessorySchema;
module.exports = AccessoryProxy;
