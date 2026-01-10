import * as admin from 'firebase-admin';
import * as path from 'path';

const serviceAccount = require(
  path.join(process.cwd(), 'firebase', 'shakwa-app-e9276-firebase-adminsdk-fbsvc-47020da513.json'),
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

export default admin;
