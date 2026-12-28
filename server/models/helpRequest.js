const mongoose = require('mongoose');

const helpRequestSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  min_time: { type: Number, required: true }, // in minutes
  helper_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  status: { type: String, enum: ['open', 'accepted', 'completed'], default: 'open' },
  transaction: {
    credits: Number,
    completed_at: Date,
    transaction_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' }
  }
}, { timestamps: true });

module.exports = mongoose.model('HelpRequest', helpRequestSchema); 