import { auth } from "./config";
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendPasswordResetEmail 
} from "firebase/auth";

// Register a new user
export const registerUser = async (email, password) => {
  return await createUserWithEmailAndPassword(auth, email, password);
};

// Log in an existing user
export const loginUser = async (email, password) => {
  return await signInWithEmailAndPassword(auth, email, password);
};

// Send a password reset email
export const resetPassword = async (email) => {
  // This settings object forces Firebase to route the email link to your specific page
  const actionCodeSettings = {
    url: 'https://memoirecreate.co.za/reset-password',
    handleCodeInApp: false
  };

  return await sendPasswordResetEmail(auth, email, actionCodeSettings);
};