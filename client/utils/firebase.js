
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "edumaster-4b670.firebaseapp.com",
  projectId: "edumaster-4b670",
  storageBucket: "edumaster-4b670.firebasestorage.app",
  messagingSenderId: "1087349689818",
  appId: "1:1087349689818:web:9fb40581a556a7080084e3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const provider = new GoogleAuthProvider();

export {auth, provider}