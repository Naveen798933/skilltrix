const { db, admin } = require('../config/firebase');
const generateStudentID = require('../../utils/generateStudentID');

// Handles Signup or User Document Creation after Firebase Client Auth
exports.registerUser = async (req, res) => {
    try {
        const { uid, email, displayName } = req.body;
        
        if (!uid || !email) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        if (!db) {
            return res.status(200).json({ message: 'Mock registration successful (Firebase disabled)' });
        }

        const userRef = db.collection('students').doc(uid);
        const doc = await userRef.get();

        if (doc.exists) {
            return res.status(200).json({ message: 'User already exists', data: doc.data() });
        }

        // Generate Student ID
        const snapshot = await db.collection('students').get();
        const studentId = generateStudentID(snapshot.size);

        const newStudent = {
            uid,
            email,
            displayName: displayName || 'New Student',
            studentId,
            role: 'student',
            enrolledCourses: [],
            certificates: [],
            createdAt: admin.firestore.FieldValue.serverTimestamp()
        };

        await userRef.set(newStudent);
        res.status(201).json({ message: 'User registered successfully', data: newStudent });

    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).json({ error: 'Registration failed', details: error.message });
    }
};

// Get User Profile
exports.getUserProfile = async (req, res) => {
    try {
        const uid = req.user.uid; // From authMiddleware
        
        if (!db) return res.status(200).json({ message: 'Mock Profile Data', data: { name: 'Mock User' } });

        const doc = await db.collection('students').doc(uid).get();
        if (!doc.exists) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.status(200).json({ data: doc.data() });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
};
