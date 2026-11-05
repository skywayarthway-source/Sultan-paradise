import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getDatabase } from 'firebase/database'

const firebaseConfig = {
  apiKey: "AIzaSyBLO0EFsRLqu9fm4yA9WO_JX6T3qdyKAWo",
  authDomain: "rima-islam.firebaseapp.com",
  databaseURL: "https://rima-islam-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "rima-islam",
  storageBucket: "rima-islam.firebasestorage.app",
  messagingSenderId: "862333135728",
  appId: "1:862333135728:web:915450b629cbe5a199bdb5"
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getDatabase(app)

