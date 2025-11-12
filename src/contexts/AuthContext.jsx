import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

const AuthContext = createContext();

export function useAuth() { return useContext(AuthContext); }

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const signInGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    // ensure user doc
    await ensureUserDoc(result.user);
    return result;
  };

  const signUp = (email, password, profile = {}) =>
    createUserWithEmailAndPassword(auth, email, password)
      .then(async (res) => {
        await ensureUserDoc(res.user, profile);
        return res;
      });

  const signIn = (email, password) =>
    signInWithEmailAndPassword(auth, email, password);

  const logout = () => signOut(auth);

  async function ensureUserDoc(firebaseUser, profile) {
    if (!firebaseUser) return;
    const uref = doc(db, "users", firebaseUser.uid);
    const snap = await getDoc(uref);
    if (!snap.exists()) {
      await setDoc(uref, {
        uid: firebaseUser.uid,
        email: firebaseUser.email || "",
        name: profile.name || firebaseUser.displayName || "",
        roll: profile.roll || "",
        college: profile.college || "",
        createdAt: new Date().toISOString(),
      });
    }
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u || null);
      setLoading(false);
    });
    return unsub;
  }, []);

  const value = { user, loading, signInGoogle, signUp, signIn, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
