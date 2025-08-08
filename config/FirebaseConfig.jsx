import ReactNativeAsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import {
  getReactNativePersistence,
  // getAuth,
  initializeAuth,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD6W0SgE5w2XOgWdCbq2xdLcrWT2u4RcM8",
  authDomain: "medicine-tracer.firebaseapp.com",
  projectId: "medicine-tracer",
  storageBucket: "medicine-tracer.firebasestorage.app",
  messagingSenderId: "640690498632",
  appId: "1:640690498632:web:c26801c818be320be5fc7d",
  measurementId: "G-75XVJQZ8WX",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
// export const auth = getAuth(app);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});

export const db = getFirestore(app);
