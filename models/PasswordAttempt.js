const mongoose = require('mongoose');

const PasswordAttemptSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true
  },
  attempts: {
    type: Number,
    default: 1
  },
  date: {
    type: Date,
    default: Date.now,
    expires: 86400 // Automatically delete after 24 hours (in seconds)
  }
});

module.exports = mongoose.model('PasswordAttempt', PasswordAttemptSchema);
