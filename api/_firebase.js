// Firebase Admin SDK — server-side only, never runs in the browser.
// Uses a service account JSON stored as a single env var (base64 encoded).
// See README for how to generate and encode the service account key.

const admin = require('firebase-admin');

let initialized = false;

function getAdmin() {
  if (initialized) return admin;

  const serviceAccountB64 = process.env.FIREBASE_SERVICE_ACCOUNT_B64;
  if (!serviceAccountB64) {
    throw new Error(
      'FIREBASE_SERVICE_ACCOUNT_B64 env var is not set. ' +
      'See README — "Setting up notifications" section.'
    );
  }

  const serviceAccount = JSON.parse(
    Buffer.from(serviceAccountB64, 'base64').toString('utf8')
  );

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: serviceAccount.project_id,
  });

  initialized = true;
  return admin;
}

function getFirestore() {
  return getAdmin().firestore();
}

module.exports = { getAdmin, getFirestore };
