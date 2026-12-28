const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const auth = require('../middlewares/auth');
const { validateUserRegistration, validateUserLogin } = require('../middlewares/validation');

// User registration and authentication
router.post('/register', validateUserRegistration, userController.register);
router.post('/login', validateUserLogin, userController.login);

// User management (protected routes)
router.get('/me', auth, userController.getCurrentUser);
router.get('/', auth, userController.getAllUsers);
router.get('/:id', auth, userController.getUserById);
router.put('/:id', auth, userController.updateUser);

module.exports = router; 