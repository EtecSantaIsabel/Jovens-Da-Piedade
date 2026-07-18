import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, doc, getDocFromServer } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDHmqNHffKJKE9gP5M6WWQkkHF5jyDBCAs",
  authDomain: "gen-lang-client-0821139342.firebaseapp.com",
  projectId: "gen-lang-client-0821139342",
  storageBucket: "gen-lang-client-0821139342.firebasestorage.app",
  messagingSenderId: "776961359865",
  appId: "1:776961359865:web:863370edcbfeebeac34728"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Use initializeFirestore to specify the custom databaseId provided in firebase-applet-config.json
export const db = initializeFirestore(app, {}, "ai-studio-blogdogrupodejov-9b4f2f3b-ecab-4ec3-a731-2f9859db8b65");

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firebase connected successfully!");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration. Client is offline.");
    } else {
      console.log("Firebase connection response:", error);
    }
  }
}

testConnection();
