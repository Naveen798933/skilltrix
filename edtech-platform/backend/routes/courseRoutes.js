const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { verifyToken } = require('../middleware/authMiddleware');
const { verifyAdmin } = require('../middleware/adminMiddleware');

// Public Routes
router.get('/', courseController.getAllCourses);
router.get('/:id', courseController.getCourseById);

// Protected Admin Routes
router.post('/', verifyToken, verifyAdmin, courseController.createCourse);
router.put('/:id', verifyToken, verifyAdmin, courseController.updateCourse);

module.exports = router;
