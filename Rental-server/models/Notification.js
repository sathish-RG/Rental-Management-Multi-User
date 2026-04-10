const mongoose = require('mongoose');
const { getTenantModel } = require('../utils/tenantContext');

const notificationSchema = new mongoose.Schema({
  message: { type: String, required: true },
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: false },
  rentalId: { type: mongoose.Schema.Types.ObjectId, ref: 'Rental', required: false },
  type: { type: String, enum: ['low-stock', 'out-of-stock', 'rental-due', 'rental-overdue', 'rental-due-tomorrow', 'service-due'], required: true },
  isRead: { type: Boolean, default: false },
  readAt: { type: Date }
}, { timestamps: true });

notificationSchema.index({ createdAt: -1 });

// --- TENANT PROXY --- 
module.exports = new Proxy(function() {}, {
  construct(target, args) {
    const Model = getTenantModel('Notification', notificationSchema, undefined);
    return new Model(...args);
  },
  get(target, prop) {
    const Model = getTenantModel('Notification', notificationSchema, undefined);
    return typeof Model[prop] === 'function' ? Model[prop].bind(Model) : Model[prop];
  }
});
