const admin = require("firebase-admin");
const { env } = require("./env");

let initialized = false;
function initFirebase() {
  if (initialized || admin.apps.length) {
    initialized = true;
    return admin;
  }
  const options = {};
  if (env.firebaseServiceAccountJson) {
    let serviceAccount;
    try { serviceAccount = JSON.parse(env.firebaseServiceAccountJson); }
    catch { throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON must contain valid JSON."); }
    options.credential = admin.credential.cert(serviceAccount);
  } else {
    options.credential = admin.credential.applicationDefault();
  }
  if (env.firebaseProjectId) options.projectId = env.firebaseProjectId;
  if (process.env.FIREBASE_STORAGE_BUCKET) options.storageBucket = process.env.FIREBASE_STORAGE_BUCKET;
  admin.initializeApp(options);
  initialized = true;
  return admin;
}
function getDb() { initFirebase(); return admin.firestore(); }
function getAuth() { initFirebase(); return admin.auth(); }
module.exports = { admin, initFirebase, getDb, getAuth };
