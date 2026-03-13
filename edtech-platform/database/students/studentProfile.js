const { db } = require('../../backend/config/firebase');

const STUDENTS_COLLECTION = 'students';

const createStudentProfile = async (studentId, data) => {
    if (!db) throw new Error("Database not initialized");
    await db.collection(STUDENTS_COLLECTION).doc(studentId).set(data);
    return { id: studentId, ...data };
};

const getStudentProfile = async (studentId) => {
    if (!db) throw new Error("Database not initialized");
    const doc = await db.collection(STUDENTS_COLLECTION).doc(studentId).get();
    if (!doc.exists) throw new Error('Student not found');
    return doc.data();
};

module.exports = { createStudentProfile, getStudentProfile };
