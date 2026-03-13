const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { verifyToken } = require('../middleware/authMiddleware');

// Validates token first, then creates order
router.post('/create-order', verifyToken, paymentController.createOrder);

// Validates token first, then verifies Razorpay success signature
router.post('/verify', verifyToken, paymentController.verifyPayment);

module.exports = router;
