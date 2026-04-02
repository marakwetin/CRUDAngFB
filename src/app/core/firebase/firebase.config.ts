import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

import { getFirebaseConfig } from './firebase-runtime-config';

export const firebaseApp = getApps().length
  ? getApp()
  : initializeApp(getFirebaseConfig());

export const firebaseAuth = getAuth(firebaseApp);
export const firebaseRtdb = getDatabase(firebaseApp);
