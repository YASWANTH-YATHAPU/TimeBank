const HelpRequest = require('../models/helpRequest');
const User = require('../models/user');
const Transaction = require('../models/transaction');

exports.createRequest = async (req, res, next) => {
  try {
    const { title, description, min_time } = req.body;
    if (!title || !description || !min_time) {
      return res.status(400).json({ message: 'Title, description and min_time are required' });
    }

    // Check if user has at least 1 credit to create a request
    const user = await User.findById(req.user._id);
    if (user.time_credits < 1) {
      return res.status(400).json({ 
        message: 'You need at least 1 credit to create a help request. Please help others first to earn credits.' 
      });
    }

    const request = new HelpRequest({
      user_id: req.user._id, // Get user ID from JWT token
      title,
      description,
      min_time
    });
    await request.save();

    res.status(201).json(request);
  } catch (err) {
    next(err);
  }
};

exports.getAllRequests = async (req, res, next) => {
  try {
    // Only return open and accepted requests (filter out completed ones)
    const requests = await HelpRequest.find({ 
      status: { $in: ['open', 'accepted'] } 
    })
      .populate('user_id', 'username name')
      .populate('helper_id', 'username name')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    next(err);
  }
};

exports.getRequestById = async (req, res, next) => {
  try {
    const request = await HelpRequest.findById(req.params.id)
      .populate('user_id', 'username name about skills')
      .populate('helper_id', 'username name about skills');
    
    if (!request) return res.status(404).json({ message: 'Request not found' });
    res.json(request);
  } catch (err) {
    next(err);
  }
};

exports.updateRequest = async (req, res, next) => {
  try {
    const { title, description, min_time } = req.body;
    const request = await HelpRequest.findByIdAndUpdate(
      req.params.id,
      { title, description, min_time },
      { new: true }
    );
    
    if (!request) return res.status(404).json({ message: 'Request not found' });
    res.json(request);
  } catch (err) {
    next(err);
  }
};

exports.deleteRequest = async (req, res, next) => {
  try {
    const request = await HelpRequest.findByIdAndDelete(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    res.json({ message: 'Request deleted successfully' });
  } catch (err) {
    next(err);
  }
};

exports.acceptRequest = async (req, res, next) => {
  try {
    const { helper_id } = req.body;
    if (!helper_id) {
      return res.status(400).json({ message: 'Helper ID is required' });
    }

    const request = await HelpRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    
    if (request.status !== 'open') {
      return res.status(400).json({ message: 'Request is not open for acceptance' });
    }

    // Check if user is trying to accept their own request
    if (request.user_id.toString() === helper_id) {
      return res.status(400).json({ message: 'You cannot accept your own request' });
    }

    request.helper_id = helper_id;
    request.status = 'accepted';
    await request.save();

    res.json(request);
  } catch (err) {
    next(err);
  }
};

exports.completeRequest = async (req, res, next) => {
  try {
    const { credits } = req.body;
    if (!credits) {
      return res.status(400).json({ message: 'Credits are required' });
    }

    const request = await HelpRequest.findById(req.params.id);
    if (!request) return res.status(404).json({ message: 'Request not found' });
    
    if (request.status !== 'accepted') {
      return res.status(400).json({ message: 'Request must be accepted before completion' });
    }

    // Check if requester has enough credits
    const requester = await User.findById(request.user_id);
    if (requester.time_credits < credits) {
      return res.status(400).json({ 
        message: `You only have ${requester.time_credits} credits. You need ${credits} credits to complete this request.` 
      });
    }

    // Create transaction
    const transaction = new Transaction({
      request_id: request._id,
      requester_id: request.user_id,
      helper_id: request.helper_id,
      credits,
      completed_at: new Date()
    });
    await transaction.save();

    // Update request
    request.status = 'completed';
    request.transaction = {
      credits,
      completed_at: new Date(),
      transaction_id: transaction._id
    };
    await request.save();

    // Update user credits - deduct from requester, add to helper
    await User.findByIdAndUpdate(request.user_id, { $inc: { time_credits: -credits } });
    await User.findByIdAndUpdate(request.helper_id, { $inc: { time_credits: credits } });

    res.json({ request, transaction });
  } catch (err) {
    next(err);
  }
};

exports.getRequestsByUser = async (req, res, next) => {
  try {
    const requests = await HelpRequest.find({ user_id: req.params.userId })
      .populate('user_id', 'username name')
      .populate('helper_id', 'username name')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    next(err);
  }
}; 