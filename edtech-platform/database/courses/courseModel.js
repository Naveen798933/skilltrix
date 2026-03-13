const { db } = require('../../backend/config/firebase');

const COURSES_COLLECTION = 'courses';

const createCourse = async (courseData) => {
    if (!db) throw new Error("Database not initialized");
    const docRef = await db.collection(COURSES_COLLECTION).add(courseData);
    return { id: docRef.id, ...courseData };
};

const getAllCourses = async () => {
    if (!db) throw new Error("Database not initialized");
    const snapshot = await db.collection(COURSES_COLLECTION).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

const getCourseById = async (courseId) => {
    if (!db) throw new Error("Database not initialized");
    const doc = await db.collection(COURSES_COLLECTION).doc(courseId).get();
    if (!doc.exists) throw new Error('Course not found');
    return { id: doc.id, ...doc.data() };
};

module.exports = { createCourse, getAllCourses, getCourseById };
