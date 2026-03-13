const { admin, db } = require('../config/firebase');

/**
 * Middleware to strictly check if the authenticated user has an Admin role.
 * MUST be called AFTER the authMiddleware.verifyToken.
 */
const verifyAdmin = async (req, res, next) => {
    try {
        // req.user is set by authMiddleware
        if (!req.user || !req.user.uid) {
            return res.status(401).json({ error: 'Unauthorized', message: 'User object missing' });
        }

        if (!db) {
            console.warn("[Admin Middleware] Firebase DB missing. Assuming true for dev simulation.");
            return next();
        }

        // Ideally, we'd check Firebase Custom Claims. If not used, check a 'users' collection.
        // Assuming we maintain a 'roles' field in the 'users' collection:
        const userDoc = await db.collection('users').doc(req.user.uid).get();
        
        if (!userDoc.exists) {
            return res.status(404).json({ error: 'Not Found', message: 'User profile not found' });
        }

        const userData = userDoc.data();

        if (userData.role !== 'admin' && userData.role !== 'superadmin') {
             return res.status(403).json({ error: 'Forbidden', message: 'Admin privileges required' });
        }

        next();

    } catch (error) {
        console.error('Admin verification error:', error);
        res.status(500).json({ error: 'Internal Error', message: 'Failed to verify admin status' });
    }
}

module.exports = { verifyAdmin };
