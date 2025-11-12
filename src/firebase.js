// Replace with your Firebase config
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCr90bd9qILn1atwtrUFVs--zcyTWtLLbQ",
  authDomain: "jntuk-r20-csm-calculator.firebaseapp.com",
  projectId: "jntuk-r20-csm-calculator",
  storageBucket: "jntuk-r20-csm-calculator.firebasestorage.app",
  messagingSenderId: "1043048916569",
  appId: "1:1043048916569:web:f5b965435f700ceb033348",
  measurementId: "G-0NE4422KFB"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;