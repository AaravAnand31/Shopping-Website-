// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// ✅ Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCxcqFGNvrx5Fk-KZG5bZUzKbh1-j2a9eI",
  authDomain: "shopping-web-98a1c.firebaseapp.com",
  projectId: "shopping-web-98a1c",
  storageBucket: "shopping-web-98a1c.firebasestorage.app",
  messagingSenderId: "424953674239",
  appId: "1:424953674239:web:8e8a2bd0c60a06e79b8fca",
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { db, auth };
