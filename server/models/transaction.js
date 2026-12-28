const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  request_id: { type: mongoose.Schema.Types.ObjectId, ref: 'HelpRequest', required: true },
  requester_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  helper_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  credits: { type: Number, required: true },
  completed_at: { type: Date, required: true }
}, { timestamps: true });

module.exports = mongoose.model('Transaction', transactionSchema); 