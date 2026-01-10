import * as admin from 'firebase-admin';
import * as path from 'path';

const serviceAccount = require(
  path.join(process.cwd(), 'firebase', 'shakwa-app-e9276-firebase-adminsdk-fbsvc-47020da513.json'),
);
console.log('🔥 Loading Firebase Admin...');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});
console.log('✅ Firebase Admin initialized');
console.log('📦 Firebase apps:', admin.apps.length);


export default admin;