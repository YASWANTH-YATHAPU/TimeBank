const Transaction = require('../models/transaction');
const HelpRequest = require('../models/helpRequest');
const User = require('../models/user');

exports.getAllTransactions = async (req, res, next) => {
  try {
    const transactions = await Transaction.find()
      .populate('request_id', 'title description')
      .populate('requester_id', 'username name')
      .populate('helper_id', 'username name')
      .sort({ createdAt: -1 });
    res.json(transactions);
  } catch (err) {
    next(err);
  }
};

exports.getTransactionById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('request_id', 'title description')
      .populate('requester_id', 'username name')
      .populate('helper_id', 'username name');
    
    if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
    res.json(transaction);
  } catch (err) {
    next(err);
  }
};

exports.getTransactionsByUser = async (req, res, next) => {
  try {
    const transactions = await Transaction.find({
      $or: [
        { requester_id: req.params.userId },
        { helper_id: req.params.userId }
      ]
    })
    .populate('request_id', 'title description')
    .populate('requester_id', 'username name')
    .populate('helper_id', 'username name')
    .sort({ createdAt: -1 });
    
    res.json(transactions);
  } catch (err) {
    next(err);
  }
};

exports.getUserCredits = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId).select('time_credits username');
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    res.json({ 
      user_id: user._id,
      username: user.username,
      time_credits: user.time_credits 
    });
  } catch (err) {
    next(err);
  }
};

exports.getTransactionStats = async (req, res, next) => {
  try {
    const totalTransactions = await Transaction.countDocuments();
    const totalCreditsExchanged = await Transaction.aggregate([
      { $group: { _id: null, total: { $sum: '$credits' } } }
    ]);
    
    const recentTransactions = await Transaction.find()
      .populate('requester_id', 'username')
      .populate('helper_id', 'username')
      .sort({ createdAt: -1 })
      .limit(5);
    
    res.json({
      totalTransactions,
      totalCreditsExchanged: totalCreditsExchanged[0]?.total || 0,
      recentTransactions
    });
  } catch (err) {
    next(err);
  }
}; 