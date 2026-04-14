const mongoose = require('mongoose');
const { getTenantModel } = require('../utils/tenantContext');

const productSchema = new mongoose.Schema({
  productId: {
    type: String,
    unique: true,
    sparse: true, // Allow multiple null values
    trim: true
  },
  unit: {
    type: String,
    enum: ['liter', 'kilogram', 'none'],
    default: 'none',
    required: true
  },
  sku: {
    type: String,
    trim: true,
    required: false
  },
  hsnNumber: {
    type: String,
    trim: true,
    required: false
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  image: {
    type: String,
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  purchaseCost: {
    type: Number,
    min: 0,
    default: 0
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    default: 0,
    min: 0
  },
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RentalSupplier',
    required: false
  },
  batchNumber: {
    type: String,
    trim: true
  },
  addedDate: {
    type: Date,
    default: Date.now
  },
  manufacturingDate: {
    type: Date
  },
  expiryDate: {
    type: Date
  },
  reorderLevel: {
    type: Number,
    default: 10,
    min: 1
  },
  isRental: {
    type: Boolean,
    default: false
  },
  isSellingAccessory: {
    type: Boolean,
    default: false
  },
  rentalPrice: {
    hourly: {
      type: Number,
      min: 0,
      default: 0
    },
    daily: {
      type: Number,
      min: 0,
      default: 0
    },
    weekly: {
      type: Number,
      min: 0,
      default: 0
    },
    monthly: {
      type: Number,
      min: 0,
      default: 0
    }
  },
  minRentalHours: {
    type: Number,
    default: 1,
    min: 1
  },
  serviceAlertSettings: {
    intervalType: {
      type: String,
      enum: ['hours', 'days', 'months'],
      default: 'months'
    },
    intervalValue: {
      type: Number,
      min: 0
    },
    alertMessage: {
      type: String,
      default: 'Service Due'
    }
  }
}, { timestamps: true });

// Add indexes for better query performance
productSchema.index({ name: 1 });
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ quantity: 1 });

// Add a virtual for stock status
productSchema.virtual('stockStatus').get(function () {
  if (this.quantity === 0) return 'out_of_stock';
  if (this.quantity <= 10) return 'low_stock';
  return 'in_stock';
});

// Add virtuals for profit calculations
productSchema.virtual('profit').get(function () {
  if (!this.purchaseCost || this.purchaseCost === 0) return 0;
  return this.price - this.purchaseCost;
});

productSchema.virtual('profitMargin').get(function () {
  if (!this.purchaseCost || this.purchaseCost === 0) return 0;
  return ((this.price - this.purchaseCost) / this.purchaseCost) * 100;
});

// Ensure virtual fields are included in JSON output
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

// --- TENANT PROXY --- 
const ProductProxy = new Proxy(function() {}, {

  construct(target, args) {
    const Model = getTenantModel('Product', productSchema, 'products');
    return new Model(...args);
  },
  get(target, prop) {
    if (prop === 'schema') return productSchema;

    const Model = getTenantModel('Product', productSchema, 'products');
    return typeof Model[prop] === 'function' ? Model[prop].bind(Model) : Model[prop];
  }

});

ProductProxy.schema = productSchema;
module.exports = ProductProxy;
