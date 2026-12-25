import { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

// The shape of a brand-new user profile document.
function makeProfile(name, email, track) {
  return {
    name,
    email,
    track: track || "General STEM",
    createdAt: serverTimestamp(),
    completedCourses: [],
    completedQuizzes: [],
    badges: [],
    savedJobs: [],
    mentorRequests: [],
    savingsGoal: null,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load the user's profile document. Never throws, so the app can't get stuck on "Loading...".
  // Self-healing: if someone is logged in but has no profile document yet (for example the account
  // was created before Firestore was set up), create a default one instead of showing blank pages.
  async function loadProfile(firebaseUser) {
    try {
      const ref = doc(db, "users", firebaseUser.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setProfile(snap.data());
      } else {
        const name = firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Learner";
        await setDoc(ref, makeProfile(name, firebaseUser.email || "", "General STEM"));
        const created = await getDoc(ref);
        setProfile(created.data());
      }
      setProfileError(false);
    } catch (err) {
      console.error("Could not load profile:", err);
      setProfileError(true);
    }
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await loadProfile(firebaseUser);
      } else {
        setProfile(null);
        setProfileError(false);
      }
      setLoading(false); // always runs, even if the profile fetch failed
    });
    return unsub;
  }, []);

  async function signup(name, email, password, track) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    await setDoc(doc(db, "users", cred.user.uid), makeProfile(name, email, track));
    const created = await getDoc(doc(db, "users", cred.user.uid));
    setProfile(created.data());
    return cred.user;
  }

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  function logout() {
    return signOut(auth);
  }

  async function refreshProfile() {
    if (!user) return;
    await loadProfile(user);
  }

  const value = { user, profile, profileError, loading, signup, login, logout, refreshProfile };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
