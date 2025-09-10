// firebase.js
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";   // 👈 add this

const firebaseConfig = {
  apiKey: "AIzaSyBjvpFD7hRMwpNP1DnXKht7EfU_1zKiz4U",
  authDomain: "lcip-23d04.firebaseapp.com",
  projectId: "lcip-23d04",
  storageBucket: "lcip-23d04.firebasestorage.app",
  messagingSenderId: "392074993757",
  appId: "1:392074993757:web:507dcc938d44cfb7ebedb4",
  measurementId: "G-L19V1T7S5P"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Optional: only works in browser environment
const analytics = getAnalytics(app);

export const database = getDatabase(app);
export const auth = getAuth(app);  // 👈 export auth
