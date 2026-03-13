const { db } = require('../../backend/config/firebase');

const CERTIFICATES_COLLECTION = 'certificates';

const createCertificateRecord = async (certId, certData) => {
    if (!db) throw new Error("Database not initialized");
    await db.collection(CERTIFICATES_COLLECTION).doc(certId).set(certData);
    return { id: certId, ...certData };
};

const getCertificate = async (certId) => {
    if (!db) throw new Error("Database not initialized");
    const doc = await db.collection(CERTIFICATES_COLLECTION).doc(certId).get();
    if (!doc.exists) return null;
    return doc.data();
};

const getCertificatesByStudent = async (studentId) => {
    if (!db) throw new Error("Database not initialized");
    const snapshot = await db.collection(CERTIFICATES_COLLECTION).where('studentId', '==', studentId).get();
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

module.exports = { createCertificateRecord, getCertificate, getCertificatesByStudent };
