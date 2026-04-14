const mongoose = require('mongoose');
const { getTenantModel } = require('../utils/tenantContext');

const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      minlength: 2,
      maxlength: 100
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500
    },
    status: {
      type: String,
      enum: ['active', 'inactive'],
      default: 'active'
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  { timestamps: true }
);

categorySchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toString()
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-');
  }
  next();
});

// --- TENANT PROXY --- 
const CategoryProxy = new Proxy(function() {}, {

  construct(target, args) {
    const Model = getTenantModel('Category', categorySchema, undefined);
    return new Model(...args);
  },
  get(target, prop) {
    if (prop === 'schema') return categorySchema;

    const Model = getTenantModel('Category', categorySchema, undefined);
    return typeof Model[prop] === 'function' ? Model[prop].bind(Model) : Model[prop];
  }

});

CategoryProxy.schema = categorySchema;
module.exports = CategoryProxy;
