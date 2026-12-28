const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const auth = require('../middlewares/auth');
const { validateMessage } = require('../middlewares/validation');

// All message routes require authentication
router.use(auth);

// Send a message
router.post('/', validateMessage, messageController.create);

// Fetch all messages for a help request
router.get('/request/:request_id', messageController.getByRequestId);

// Get messages between current user and another user for a specific request
router.get('/request/:request_id/user/:other_user_id', messageController.getMessagesBetweenUsers);

// Get all conversations for the current user
router.get('/conversations', messageController.getUserConversations);

// Get all messages with a user
router.get('/user/:other_user_id', messageController.getAllMessagesWithUser);

module.exports = router; 