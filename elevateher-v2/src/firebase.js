// Firebase initialization.
// Fill in your project's config in a .env file (see .env.example) before running.
// Get these values from: Firebase Console -> Project Settings -> General -> Your apps -> SDK setup and config
import { initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaEnterpriseProvider, ReCaptchaV3Provider } from "firebase/app-check";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

// App Check proves that AI requests come from YOUR app, so nobody else can use your Gemini quota.
//  - Production (deployed site, after npm run build): set VITE_RECAPTCHA_SITE_KEY. By default this uses reCAPTCHA Enterprise
//    (Firebase's recommended provider). Set VITE_RECAPTCHA_PROVIDER=v3 if your key is a classic v3 key.
//  - Local development: OPT-IN. Set VITE_USE_APPCHECK=true in .env to use a debug token. A token is then
//    printed in the browser console; register it in Firebase console -> Security -> App Check.
const recaptchaKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
const useDebugAppCheck = import.meta.env.DEV && import.meta.env.VITE_USE_APPCHECK === "true";
if (useDebugAppCheck) {
  self.FIREBASE_APPCHECK_DEBUG_TOKEN = true;
}
if ((import.meta.env.PROD && recaptchaKey) || useDebugAppCheck) {
  const key = recaptchaKey || "debug-mode-placeholder"; // the key is unused in debug mode
  const provider =
    import.meta.env.VITE_RECAPTCHA_PROVIDER === "v3"
      ? new ReCaptchaV3Provider(key)
      : new ReCaptchaEnterpriseProvider(key);
  initializeAppCheck(app, { provider, isTokenAutoRefreshEnabled: true });
}

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
