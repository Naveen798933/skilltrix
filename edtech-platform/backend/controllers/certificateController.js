const { db, admin } = require('../config/firebase');
const generateCertificateID = require('../../utils/generateCertificateID');
const generateCertificatePDF = require('../services/certificateGenerator');
const path = require('path');
const fs = require('fs');

/**
 * Request Certificate unlocking (Usually called after passing a quiz)
 */
exports.requestCertificate = async (req, res) => {
    try {
        const { courseId, score, rank } = req.body;
        const uid = req.user.uid;

        const certId = generateCertificateID();

        const certData = {
            certificateId: certId,
            uid,
            courseId,
            score,
            rank,
            status: 'pending_approval',  // Requires Admin unlock
            requestedAt: admin ? admin.firestore.FieldValue.serverTimestamp() : new Date()
        };

        if (db) {
            await db.collection('certificates').doc(certId).set(certData);
        }

        res.status(201).json({ message: 'Certificate requested successfully', certificateId: certId });
    } catch (error) {
        console.error("Cert Request Error:", error);
        res.status(500).json({ error: 'Failed to request certificate' });
    }
};

/**
 * Admin unlocks/generates the certificate
 */
exports.unlockCertificate = async (req, res) => {
    try {
        const { certificateId } = req.params;

        if (!db) {
            // Mock generator
            return res.status(200).json({ message: 'Mock Certificate Unlocked' });
        }

        const certRef = db.collection('certificates').doc(certificateId);
        const doc = await certRef.get();

        if (!doc.exists) return res.status(404).json({ error: 'Certificate not found' });
        const certData = doc.data();

        // Fetch User and Course Details to write to PDF
        const userDoc = await db.collection('students').doc(certData.uid).get();
        const courseDoc = await db.collection('courses').doc(certData.courseId).get();

        const studentName = userDoc.exists ? userDoc.data().displayName : 'Student';
        const studentId = userDoc.exists ? userDoc.data().studentId : 'STU-00000';
        const courseName = courseDoc.exists ? courseDoc.data().title : 'Course';

        const pdfData = {
            studentName,
            courseName,
            score: certData.score,
            rank: certData.rank,
            studentId,
            certificateId,
            completionDate: new Date().toLocaleDateString()
        };

        // Generate the PDF
        await generateCertificatePDF(pdfData);

        // Update DB
        await certRef.update({
            status: 'unlocked',
            unlockedAt: admin.firestore.FieldValue.serverTimestamp()
        });

        res.status(200).json({ message: 'Certificate unlocked and generated successfully' });
    } catch (error) {
        console.error("Unlock error:", error);
        res.status(500).json({ error: 'Failed to unlock certificate' });
    }
};

/**
 * Public Verification Endpoint (Used by QR Code)
 */
exports.verifyCertificate = async (req, res) => {
    try {
        const { certificateId } = req.params;

        if (!db) return res.status(200).json({ data: { status: 'mock_verified', name: 'John Doe', course: 'Mock Course' } });

        const doc = await db.collection('certificates').doc(certificateId).get();

        if (!doc.exists || doc.data().status !== 'unlocked') {
            return res.status(404).json({ error: 'Certificate Invalid or Not Found' });
        }

        res.status(200).json({ data: doc.data(), verified: true });
    } catch (error) {
        res.status(500).json({ error: 'Verification error' });
    }
};
