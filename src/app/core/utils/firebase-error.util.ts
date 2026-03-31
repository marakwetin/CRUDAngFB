import { FirebaseError } from 'firebase/app';

const AUTH_MESSAGES: Record<string, string> = {
  'auth/configuration-not-found': 'Firebase Authentication is not fully configured for this sign-in method. Enable Email/Password in Firebase Console.',
  'auth/email-already-in-use': 'That email address is already in use.',
  'auth/invalid-credential': 'The email or password is incorrect.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/missing-password': 'Please enter your password.',
  'auth/popup-blocked': 'The browser blocked the sign-in popup. Allow popups and try again.',
  'auth/popup-closed-by-user': 'The sign-in popup was closed before sign-in completed.',
  'auth/too-many-requests': 'Too many attempts were made. Please try again in a moment.',
  'auth/user-not-found': 'No account exists for that email address.',
  'auth/weak-password': 'Use a stronger password with uppercase, lowercase, and numbers.'
};

const DATABASE_MESSAGES: Record<string, string> = {
  'permission-denied': 'Your Firebase database rules blocked this request.',
  unavailable: 'Firebase is temporarily unavailable. Please try again.'
};

export function getFirebaseMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    return AUTH_MESSAGES[error.code] ?? DATABASE_MESSAGES[error.code] ?? error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong while talking to Firebase.';
}
