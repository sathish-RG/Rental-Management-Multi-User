const mongoose = require('mongoose');
const { getTenantModel } = require('../utils/tenantContext');

const notificationSettingSchema = new mongoose.Schema({
  autoDeleteDays: {
    type: Number,
    min: 0,
    default: 30,
    description: 'Number of days after which notifications are automatically deleted. Set 0 to disable.'
  },
  allowManualDelete: {
    type: Boolean,
    default: true,
    description: 'Controls whether users can manually delete notifications.'
  }
}, {
  timestamps: true
});

notificationSettingSchema.statics.getSingleton = async function () {
  let doc = await this.findOne();
  if (!doc) {
    doc = await this.create({});
  }
  return doc;
};

// --- TENANT PROXY --- 
const NotificationSettingProxy = new Proxy(function() {}, {

  construct(target, args) {
    const Model = getTenantModel('NotificationSetting', notificationSettingSchema, undefined);
    return new Model(...args);
  },
  get(target, prop) {
    if (prop === 'schema') return notificationSettingSchema;

    const Model = getTenantModel('NotificationSetting', notificationSettingSchema, undefined);
    return typeof Model[prop] === 'function' ? Model[prop].bind(Model) : Model[prop];
  }

});

NotificationSettingProxy.schema = notificationSettingSchema;
module.exports = NotificationSettingProxy;
