const { db, admin } = require('../config/firebase');

exports.getAllCourses = async (req, res) => {
    try {
        if (!db) {
            // Mock response if DB not connected
            return res.status(200).json({ data: [{ id: 'mock1', title: 'React Masterclass' }] });
        }

        const snapshot = await db.collection('courses').get();
        const courses = [];
        snapshot.forEach(doc => courses.push({ id: doc.id, ...doc.data() }));

        res.status(200).json({ data: courses });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch courses' });
    }
};

exports.getCourseById = async (req, res) => {
    try {
        if (!db) return res.status(200).json({ data: { id: req.params.id, title: 'Mock Course' } });

        const doc = await db.collection('courses').doc(req.params.id).get();
        if (!doc.exists) return res.status(404).json({ error: 'Course not found' });

        res.status(200).json({ data: { id: doc.id, ...doc.data() } });
    } catch (error) {
        res.status(500).json({ error: 'Error fetching course' });
    }
};

// Admin Only
exports.createCourse = async (req, res) => {
    try {
        const courseData = req.body;
        
        if (!db) return res.status(201).json({ message: 'Mock Course Created', data: courseData });

        courseData.createdAt = admin.firestore.FieldValue.serverTimestamp();
        const newDoc = await db.collection('courses').add(courseData);
        
        res.status(201).json({ message: 'Course created completely', id: newDoc.id });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create course' });
    }
};

// Admin Only
exports.updateCourse = async (req, res) => {
    try {
        if (!db) return res.status(200).json({ message: 'Mock Course Updated' });

        await db.collection('courses').doc(req.params.id).update(req.body);
        res.status(200).json({ message: 'Course updated successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update course' });
    }
}
