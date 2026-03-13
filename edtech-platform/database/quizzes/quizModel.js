const { db } = require('../../backend/config/firebase');

const QUIZZES_COLLECTION = 'quizzes';

const createQuiz = async (courseId, quizData) => {
    if (!db) throw new Error("Database not initialized");
    const docRef = await db.collection(QUIZZES_COLLECTION).add({ courseId, ...quizData });
    return { id: docRef.id, courseId, ...quizData };
};

const getQuizByCourseId = async (courseId) => {
    if (!db) throw new Error("Database not initialized");
    const snapshot = await db.collection(QUIZZES_COLLECTION).where('courseId', '==', courseId).get();
    if (snapshot.empty) return null;
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() };
};

module.exports = { createQuiz, getQuizByCourseId };
