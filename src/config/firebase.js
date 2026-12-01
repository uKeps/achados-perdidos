import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseApp = initializeApp({ apiKey: process.env.FIREBASE_API_KEY });

export const firebaseAuth = getAuth(firebaseApp);
