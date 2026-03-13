const express = require('express');
const router = express.Router();
const quizController = require('../controllers/quizController');
const { verifyToken } = require('../middleware/authMiddleware');

// Protected Routes (Students submitting/getting quizzes)
router.post('/submit', verifyToken, quizController.submitQuiz);
router.get('/:courseId', verifyToken, quizController.getQuizResult);

// Optionally add Admin routes here for creating Quiz questions

module.exports = router;
