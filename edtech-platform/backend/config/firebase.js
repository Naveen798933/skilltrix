const admin = require('firebase-admin');

// Note: Ensure the FIREBASE_PRIVATE_KEY is formatted correctly in the .env file
// Specifically, replace literal '\n' characters with actual newlines if parsing from string
try {
  // If we have env variables set, use them
  if (process.env.FIREBASE_PROJECT_ID) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') : undefined,
      }),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET // Optional: for Firebase Storage
    });
    console.log('Firebase Admin initialized from environment variables.');
  } else {
    // Development fallback: using local serviceAccountKey.json
    console.log('Firebase Admin initializing from local serviceAccountKey.json...');
    const serviceAccount = require('./../serviceAccountKey.json');
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  }
} catch (error) {
  console.error("Firebase Initialization Error:", error);
}

const db = admin.firestore && admin.apps.length > 0 ? admin.firestore() : null;
const auth = admin.auth && admin.apps.length > 0 ? admin.auth() : null;
const storage = admin.storage && admin.apps.length > 0 ? admin.storage() : null;

module.exports = { admin, db, auth, storage };
