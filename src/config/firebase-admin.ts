import * as admin from 'firebase-admin';
import * as path from 'path';

const serviceAccount = require(
  path.join(process.cwd(), 'firebase', 'serviceAccountKey.json'),
);

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

export default admin;
