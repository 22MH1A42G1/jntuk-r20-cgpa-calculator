import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function Account() {
  const { user, signInGoogle, signUp, signIn, logout } = useAuth();
  const [loadingProfile, setLoading] = useState(false);

  async function saveProfile(payload) {
    if (!user) return alert("Login first");
    setLoading(true);
    try {
      await setDoc(doc(db, "users", user.uid), payload, { merge: true });
      alert("Saved");
    } catch (e) { alert("Save failed"); }
    setLoading(false);
  }

  return (
    <div className="p-4">
      {!user ? (
        <div className="space-y-3">
          <button onClick={signInGoogle} className="px-4 py-2 bg-blue-600 text-white rounded">Sign in with Google</button>
          <div>
            <h3 className="font-semibold">Email Login / Register</h3>
            {/* simple inline login/signup prompt for demo */}
            <AuthInline onLogin={signIn} onSignup={signUp} />
          </div>
        </div>
      ) : (
        <div>
          <h3 className="text-xl font-semibold mb-2">{user.displayName || user.email}</h3>
          <div className="bg-white border rounded p-4 space-y-2">
            <div><b>Email:</b> {user.email}</div>
            <div><b>UID:</b> {user.uid}</div>
            <button onClick={logout} className="px-3 py-2 border rounded">Logout</button>
          </div>
        </div>
      )}
    </div>
  );
}

function AuthInline({ onLogin, onSignup }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  return (
    <div className="space-y-2">
      <input className="border rounded px-2 py-1 w-full" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input className="border rounded px-2 py-1 w-full" placeholder="Password" type="password" value={pw} onChange={e=>setPw(e.target.value)} />
      <div className="flex gap-2">
        <button onClick={()=>onLogin(email,pw)} className="px-3 py-2 border rounded">Login</button>
        <button onClick={()=>onSignup(email,pw)} className="px-3 py-2 border rounded">Sign up</button>
      </div>
    </div>
  );
}
