const mongoose = require('mongoose');

const DeletedUserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String
  },
  address: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: String
  },
  role: {
    type: String,
    default: 'user'
  },
  registeredAt: {
    type: Date
  },
  deletedAt: {
    type: Date,
    default: Date.now
  },
  deletionReason: {
    type: String,
    default: 'Not specified'
  },
  orderCount: {
    type: Number,
    default: 0
  },
  totalSpent: {
    type: Number,
    default: 0
  },
  originalUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
});

module.exports = mongoose.model('DeletedUser', DeletedUserSchema);
