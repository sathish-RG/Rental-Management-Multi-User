const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const masterUserSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ["owner"], // Only systems owners exist here
    default: "owner",
  },
  status: {
    type: String,
    enum: ["active", "suspended"],
    default: "active"
  }
});

masterUserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

masterUserSchema.methods.matchPassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

// DO NOT compile with mongoose.model here; this runs on the master connection.
module.exports = masterUserSchema;
