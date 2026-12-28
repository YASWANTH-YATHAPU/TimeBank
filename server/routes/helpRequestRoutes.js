const express = require('express');
const router = express.Router();
const helpRequestController = require('../controllers/helpRequestController');
const auth = require('../middlewares/auth');
const { validateHelpRequest, validateRequestAcceptance, validateRequestCompletion } = require('../middlewares/validation');

// CRUD operations (protected routes)
router.post('/', auth, validateHelpRequest, helpRequestController.createRequest);
router.get('/', helpRequestController.getAllRequests); // Public route to view requests
router.get('/:id', helpRequestController.getRequestById); // Public route to view specific request
router.put('/:id', auth, validateHelpRequest, helpRequestController.updateRequest);
router.delete('/:id', auth, helpRequestController.deleteRequest);

// Request management (protected routes)
router.post('/:id/accept', auth, validateRequestAcceptance, helpRequestController.acceptRequest);
router.post('/:id/complete', auth, validateRequestCompletion, helpRequestController.completeRequest);

// User-specific requests (protected route)
router.get('/user/:userId', auth, helpRequestController.getRequestsByUser);

module.exports = router; 