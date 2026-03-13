const { db, admin } = require('../config/firebase');
const calculateRank = require('../../backend/services/rankCalculator');

// Submit Quiz and calculate score/rank
exports.submitQuiz = async (req, res) => {
    try {
        const { courseId, answers } = req.body;
        const uid = req.user.uid;

        // In a real scenario, we fetch the correct answers from DB and calculate
        // For demonstration, assume answers array contains the calculated score (0-100)
        // or the client sends the score directly for simulation
        const score = req.body.score || 85; 
        
        const rank = calculateRank(score);

        const resultData = {
            uid,
            courseId,
            score,
            rank,
            submittedAt: admin ? admin.firestore.FieldValue.serverTimestamp() : new Date(),
        };

        if (db) {
            // Save to quizzes/results collection
            await db.collection('quizResults').add(resultData);
            
            // Update Student Profile with new rank/score if needed
            // ...
        }

        res.status(200).json({
            message: 'Quiz submitted successfully',
            data: { score, rank }
        });

    } catch (error) {
        console.error("Quiz submission error:", error);
        res.status(500).json({ error: 'Failed to submit quiz' });
    }
};

// Get Quiz Results for a specific course
exports.getQuizResult = async (req, res) => {
    try {
        const { courseId } = req.params;
        const uid = req.user.uid;

        if (!db) {
            return res.status(200).json({ data: { score: 92, rank: 'Platinum' } });
        }

        const snapshot = await db.collection('quizResults')
            .where('uid', '==', uid)
            .where('courseId', '==', courseId)
            .orderBy('submittedAt', 'desc')
            .limit(1)
            .get();

        if (snapshot.empty) {
            return res.status(404).json({ error: 'No quiz results found' });
        }

        res.status(200).json({ data: snapshot.docs[0].data() });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch quiz results' });
    }
};
