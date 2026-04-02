import { FirebaseOptions } from 'firebase/app';

const firebaseConfigUrl = new URL('assets/firebase-config.json', document.baseURI).toString();

let firebaseConfig: FirebaseOptions | null = null;

const requiredKeys: Array<keyof FirebaseOptions> = [
  'apiKey',
  'authDomain',
  'databaseURL',
  'projectId',
  'storageBucket',
  'messagingSenderId',
  'appId'
];

export async function loadFirebaseConfig(): Promise<void> {
  if (firebaseConfig) {
    return;
  }

  const response = await fetch(firebaseConfigUrl, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(`Unable to load Firebase config from ${firebaseConfigUrl} (${response.status}).`);
  }

  const config = (await response.json()) as FirebaseOptions;
  const missingKeys = requiredKeys.filter(key => !config[key]);

  if (missingKeys.length > 0) {
    throw new Error(`Firebase config is missing required keys: ${missingKeys.join(', ')}.`);
  }

  firebaseConfig = config;
}

export function getFirebaseConfig(): FirebaseOptions {
  if (!firebaseConfig) {
    throw new Error('Firebase config has not been loaded yet.');
  }

  return firebaseConfig;
}
