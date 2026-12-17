import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDN8hlvY2Y0ZE9Ql66g2t3JwuiXNce9FEA",
  authDomain: "adatams-pastries.firebaseapp.com",
  projectId: "adatams-pastries",
  storageBucket: "adatams-pastries.firebasestorage.app",
  messagingSenderId: "1060271288942",
  appId: "1:1060271288942:web:a46b672af9b57e27d7ac7f"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
