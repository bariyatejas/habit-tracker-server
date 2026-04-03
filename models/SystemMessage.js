const mongoose = require('mongoose');

const SystemMessageSchema = new mongoose.Schema({
  text: { type: String, required: true },
  type: { type: String, enum: ['info', 'warning', 'alert'], default: 'info' },
  active: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('SystemMessage', SystemMessageSchema);