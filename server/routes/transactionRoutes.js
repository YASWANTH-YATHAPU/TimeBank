const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const auth = require('../middlewares/auth');

// Transaction management (protected routes)
router.get('/', auth, transactionController.getAllTransactions);
router.get('/:id', auth, transactionController.getTransactionById);
router.get('/user/:userId', auth, transactionController.getTransactionsByUser);

// User credits (protected route)
router.get('/credits/:userId', auth, transactionController.getUserCredits);

// Statistics (protected route)
router.get('/stats/overview', auth, transactionController.getTransactionStats);

module.exports = router; 