const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

// Public Route (Called by client after Firebase Firebase login/signup successful)
router.post('/register', authController.registerUser);

// Protected Route (Requires valid JWT)
router.get('/profile', verifyToken, authController.getUserProfile);

module.exports = router;
