const defaultFirebaseConfig = {
  apiKey: 'AIzaSyBIItmzXywQDXNcY0dx39Q2mY8zrs3B8qY',
  authDomain: 'kassala-radio.firebaseapp.com',
  projectId: 'kassala-radio',
  storageBucket: 'kassala-radio.firebasestorage.app',
  messagingSenderId: '382814820160',
  appId: '1:382814820160:web:5d93904e31db6fca6c0ca5',
}

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || defaultFirebaseConfig.apiKey,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || defaultFirebaseConfig.authDomain,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || defaultFirebaseConfig.projectId,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || defaultFirebaseConfig.storageBucket,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || defaultFirebaseConfig.messagingSenderId,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || defaultFirebaseConfig.appId,
}

export const firebaseEnabled = Object.values(firebaseConfig).every(Boolean)
