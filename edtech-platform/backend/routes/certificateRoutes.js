const express = require('express');
const router = express.Router();
const certificateController = require('../controllers/certificateController');
const { verifyToken } = require('../middleware/authMiddleware');
const { verifyAdmin } = require('../middleware/adminMiddleware');

// Student requests certificate
router.post('/request', verifyToken, certificateController.requestCertificate);

// Admin unlocks it
router.post('/:certificateId/unlock', verifyToken, verifyAdmin, certificateController.unlockCertificate);

// Public verification (QR Code scan links to this logically)
router.get('/verify/:certificateId', certificateController.verifyCertificate);

module.exports = router;
