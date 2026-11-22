import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

// Para só validar ID tokens basta o id do projeto: as chaves públicas do Google são baixadas sozinhas.
initializeApp({ projectId: process.env.FIREBASE_PROJECT_ID });

export const firebaseAuth = getAuth();
