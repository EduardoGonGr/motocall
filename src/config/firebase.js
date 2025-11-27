// src/config/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDTHW_9skcV-7Whb-RLztNCdTFSNXYK9w0",
  authDomain: "motocall-eee16.firebaseapp.com",
  projectId: "motocall-eee16",
  storageBucket: "motocall-eee16.firebasestorage.app",
  messagingSenderId: "959347098182",
  appId: "1:959347098182:web:e49db26b7eab4442704047"
};



const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app)