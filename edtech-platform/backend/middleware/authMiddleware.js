const { admin } = require('../config/firebase');

/**
 * Middleware to verify Firebase ID Token from Authorization header
 */
const verifyToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            // For production, reject totally. 
            // For now, if no firebase config, we might pass a mock token to allow dev testing.
            if (!admin.auth) {
                console.warn("[Auth Middleware] Firebase not configured. Permitting request for dev simulation.");
                req.user = { uid: 'mock-user-123', email: 'student@example.com', role: 'student' };
                return next();
            }
            return res.status(401).json({ error: 'Unauthorized', message: 'No token provided' });
        }

        const idToken = authHeader.split('Bearer ')[1];

        if (!admin.auth) {
             console.warn("[Auth Middleware] Firebase not configured, but token provided. Mocking pass.");
             req.user = { uid: 'mock-user-123', email: 'student@example.com', role: 'student' };
             return next();
        }

        const decodedToken = await admin.auth().verifyIdToken(idToken);
        req.user = decodedToken; // contains uid, email, etc.
        next();

    } catch (error) {
        console.error('Error verifying auth token:', error);
        res.status(403).json({ error: 'Forbidden', message: 'Invalid or expired token' });
    }
};

module.exports = { verifyToken };
