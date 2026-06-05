// Firebase configuration (OPTIONAL).
//
// The app runs fully OFFLINE/local-first without Firebase. To enable cloud
// sync + Firebase Authentication, fill in the values below (or provide them
// through Expo public env vars) and set `enabled: true`.
//
// Never commit real secret keys to a public repo for production apps.
export const firebaseConfig = {
  enabled: false,
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_SENDER_ID || '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || '',
};
