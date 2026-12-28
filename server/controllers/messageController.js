const Message = require('../models/message');
const User = require('../models/user');

// Save new message & emit via Socket.IO
exports.create = async (req, res, next) => {
  try {
    const { request_id, receiver_id, message } = req.body;
    const sender_id = req.user._id; // From auth middleware
    
    console.log('Message creation request:', {
      request_id,
      receiver_id,
      message: message ? message.substring(0, 50) + '...' : 'empty',
      sender_id: sender_id.toString()
    });
    
    if (!request_id || !receiver_id || !message) {
      console.log('Missing required fields:', { request_id: !!request_id, receiver_id: !!receiver_id, message: !!message });
      return res.status(400).json({ message: "Request ID, receiver ID, and message are required" });
    }

    // Validate that the message is not empty
    if (message.trim().length === 0) {
      console.log('Message is empty after trim');
      return res.status(400).json({ message: "Message cannot be empty" });
    }

    console.log('Creating message in database...');
    const msg = await Message.create({ 
      request_id, 
      sender_id, 
      receiver_id, 
      message: message.trim() 
    });

    console.log('Message created successfully:', msg._id);

    // Populate sender information for the response
    await msg.populate('sender_id', 'username name');

    // Emit message via Socket.IO to the chat room (room = request_id)
    if (req.app.get('io')) {
      console.log('Emitting message via Socket.IO to room:', request_id.toString());
      req.app.get('io').to(request_id.toString()).emit('receive_message', {
        ...msg.toObject(),
        sender: msg.sender_id
      });
    } else {
      console.log('Socket.IO not available');
    }

    res.status(201).json(msg);
  } catch (err) {
    console.error('Error creating message:', err);
    next(err);
  }
};

exports.getByRequestId = async (req, res, next) => {
  try {
    const { request_id } = req.params;
    const msgs = await Message.find({ request_id })
      .populate('sender_id', 'username name')
      .populate('receiver_id', 'username name')
      .sort({ sent_at: 1 });
    res.json(msgs);
  } catch (err) {
    next(err);
  }
};

// Get messages between two users for a specific request
exports.getMessagesBetweenUsers = async (req, res, next) => {
  try {
    const { request_id, other_user_id } = req.params;
    const current_user_id = req.user._id;

    const msgs = await Message.find({
      request_id,
      $or: [
        { sender_id: current_user_id, receiver_id: other_user_id },
        { sender_id: other_user_id, receiver_id: current_user_id }
      ]
    })
    .populate('sender_id', 'username name')
    .populate('receiver_id', 'username name')
    .sort({ sent_at: 1 });

    res.json(msgs);
  } catch (err) {
    next(err);
  }
};

// Get all conversations for the current user
exports.getUserConversations = async (req, res, next) => {
  try {
    const current_user_id = req.user._id;

    // Get all messages where user is sender or receiver
    const messages = await Message.find({
      $or: [
        { sender_id: current_user_id },
        { receiver_id: current_user_id }
      ]
    })
      .populate('request_id', 'title status')
      .populate('sender_id', 'username name')
      .populate('receiver_id', 'username name')
      .sort({ sent_at: -1 });

    // Group by other user (not by request)
    const userConversations = new Map();
    messages.forEach(msg => {
      // Determine the other user in this message
      let otherUser, otherUserId;
      if (msg.sender_id._id.equals(current_user_id)) {
        otherUser = msg.receiver_id;
        otherUserId = msg.receiver_id._id.toString();
      } else {
        otherUser = msg.sender_id;
        otherUserId = msg.sender_id._id.toString();
      }
      // Only keep the latest message per user
      if (!userConversations.has(otherUserId) || msg.sent_at > userConversations.get(otherUserId).last_message.sent_at) {
        userConversations.set(otherUserId, {
          request_id: msg.request_id,
          last_message: msg,
          other_user: otherUser
        });
      }
    });
    res.json(Array.from(userConversations.values()));
  } catch (err) {
    next(err);
  }
}; 

// Get all messages between current user and another user (across all requests)
exports.getAllMessagesWithUser = async (req, res, next) => {
  try {
    const current_user_id = req.user._id;
    const { other_user_id } = req.params;
    const messages = await Message.find({
      $or: [
        { sender_id: current_user_id, receiver_id: other_user_id },
        { sender_id: other_user_id, receiver_id: current_user_id }
      ]
    })
      .populate('request_id', 'title status')
      .populate('sender_id', 'username name')
      .populate('receiver_id', 'username name')
      .sort({ sent_at: 1 });
    res.json(messages);
  } catch (err) {
    next(err);
  }
}; 