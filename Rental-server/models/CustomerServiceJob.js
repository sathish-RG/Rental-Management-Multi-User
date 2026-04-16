const mongoose = require('mongoose');
const { getTenantModel } = require('../utils/tenantContext');

const customerServiceJobSchema = new mongoose.Schema({
    customerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ServiceCustomer',
        required: false, // Changed from true to support walk-ins
        index: true
    },
    // In case of walk-in customers not in the database yet
    walkInCustomer: {
        name: String,
        phone: String
    },
    productName: {
        type: String,
        required: true,
        trim: true
    },
    productBrand: {
        type: String,
        trim: true
    },
    productModel: {
        type: String,
        trim: true
    },
    serialNumber: {
        type: String,
        trim: true,
        index: true
    },
    problemDescription: {
        type: String,
        required: true,
        trim: true
    },
    diagnosis: {
        type: String,
        trim: true
    },
    workDone: {
        type: String,
        trim: true
    },
    estimatedCost: {
        type: Number,
        default: 0,
        min: 0
    },
    laborCost: {
        type: Number,
        default: 0,
        min: 0
    },
    partsUsed: [{
        partName: {
            type: String,
            required: true,
            trim: true
        },
        partCost: {
            type: Number,
            required: true,
            min: 0
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
            default: 1
        }
    }],
    totalCost: {
        type: Number,
        default: 0,
        min: 0
    },
    actualCost: {
        type: Number,
        default: 0,
        min: 0
    },
    jobStatus: {
        type: String,
        enum: ['received', 'awaiting_approval', 'diagnosed', 'in_progress', 'ready', 'delivered', 'cancelled'],
        default: 'received',
        index: true
    },
    priority: {
        type: String,
        enum: ['low', 'normal', 'high', 'urgent'],
        default: 'normal'
    },
    receivedDate: {
        type: Date,
        default: Date.now,
        required: true
    },
    estimatedDeliveryDate: {
        type: Date
    },
    completedDate: {
        type: Date
    },
    deliveredDate: {
        type: Date
    },
    isApproved: {
        type: Boolean,
        default: false
    },
    approvedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    approvalDate: {
        type: Date
    },
    technicianName: {
        type: String,
        trim: true
    },
    technicianId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    warrantyDays: {
        type: Number,
        default: 0,
        min: 0
    },
    beforeImages: [{
        type: String // URLs
    }],
    afterImages: [{
        type: String // URLs
    }],
    internalNotes: {
        type: String,
        trim: true
    },
    customerNotes: {
        type: String,
        trim: true
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Pre-save middleware to calculate total cost
customerServiceJobSchema.pre('save', function (next) {
    // Calculate parts cost
    const partsCost = this.partsUsed.reduce((total, part) => {
        return total + (part.partCost * part.quantity);
    }, 0);

    // Total cost = parts + labor
    this.totalCost = partsCost + (this.laborCost || 0);

    // If actual cost isn't set, default to total cost
    if (!this.actualCost) {
        this.actualCost = this.totalCost;
    }

    next();
});

const CustomerServiceJobProxy = new Proxy(function() {}, {
  construct(target, args) {
    try {
      const Model = getTenantModel('CustomerServiceJob', customerServiceJobSchema, undefined);
      return new Model(...args);
    } catch (err) {
      console.error('❌ [Proxy Construct Error] CustomerServiceJob:', err.message);
      throw err;
    }
  },
  get(target, prop) {
    if (prop === 'schema') return customerServiceJobSchema;
    try {
      const Model = getTenantModel('CustomerServiceJob', customerServiceJobSchema, undefined);
      const val = Model[prop];
      return typeof val === 'function' ? val.bind(Model) : val;
    } catch (err) {
      // Allow metadata access even without context
      if (['modelName', 'base'].includes(prop)) return 'CustomerServiceJob';
      console.error(`❌ [Proxy Get Error] CustomerServiceJob.${prop}:`, err.message);
      throw err;
    }
  }
});

CustomerServiceJobProxy.schema = customerServiceJobSchema;
module.exports = CustomerServiceJobProxy;
