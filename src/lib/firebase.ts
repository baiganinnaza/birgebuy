import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyDnLsh2sfwa9Yqfiq5z1idaHIELd8396_Q',
  authDomain: 'birgebuy.firebaseapp.com',
  projectId: 'birgebuy',
  storageBucket: 'birgebuy.firebasestorage.app',
  messagingSenderId: '917939289013',
  appId: '1:917939289013:web:1e58988c7fa48078e7f7fc',
};

const app = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(app);
