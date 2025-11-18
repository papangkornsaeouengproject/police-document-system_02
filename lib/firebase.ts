// lib/firebase.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBbi6o-SHWn5fjwC2qK_3oExu8mLLRWVxU",
  authDomain: "police-document-system.firebaseapp.com",
  projectId: "police-document-system",
  storageBucket: "police-document-system.firebasestorage.app",
  messagingSenderId: "1098160074083",
  appId: "1:1098160074083:web:3b57e749e8d25634fbf756",
  measurementId: "G-JWB6CJJ1ZT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Get Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);