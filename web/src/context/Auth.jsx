import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword, deleteUser, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut, updateProfile
} from 'firebase/auth';
import { doc, getDoc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, firebaseReady } from '../lib/firebase';
import { ROLES } from '../lib/catalog';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function niceError(e) {
  const c = e?.code || '';
  if (c.includes('email-already-in-use')) return 'THAT EMAIL IS ALREADY REGISTERED';
  if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'WRONG EMAIL OR PASSWORD — TAP THE EYE TO CHECK WHAT YOU TYPED, OR USE FORGOT PASSWORD';
  if (c.includes('missing-password') || c.includes('missing-email')) return 'ENTER YOUR EMAIL AND PASSWORD';
  if (c.includes('operation-not-allowed')) return 'EMAIL/PASSWORD LOGIN IS NOT ENABLED IN FIREBASE AUTHENTICATION';
  if (c.includes('invalid-api-key') || c.includes('api-key-not-valid')) return 'FIREBASE API KEY IN .env IS WRONG';
  if (c.includes('weak-password')) return 'PASSWORD NEEDS 6+ CHARACTERS';
  if (c.includes('invalid-email')) return 'THAT EMAIL LOOKS WRONG';
  if (c.includes('too-many-requests')) return 'TOO MANY TRIES — WAIT A MINUTE';
  if (c.includes('network')) return 'NETWORK ERROR — CHECK CONNECTION';
  if (c.includes('permission-denied')) return 'ACCESS DENIED BY FIRESTORE RULES';
  return (e?.message || 'SOMETHING WENT WRONG').toUpperCase();
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [booting, setBooting] = useState(firebaseReady);

  useEffect(() => {
    if (!firebaseReady) return undefined;
    let unsubProfile = () => {};
    const unsub = onAuthStateChanged(auth, u => {
      unsubProfile(); setUser(u);
      if (!u) { setProfile(null); setBooting(false); return; }
      unsubProfile = onSnapshot(doc(db, 'users', u.uid),
        s => { setProfile(s.exists() ? { uid: u.uid, ...s.data() } : null); setBooting(false); },
        () => { setProfile(null); setBooting(false); });
    });
    return () => { unsub(); unsubProfile(); };
  }, []);

  // Explorers and Mentors register freely — no class or access code needed.
  async function register(f) {
    const name = f.name.trim();
    if (!name) throw new Error('ENTER YOUR NAME');
    if (f.role === 'student' && !f.usn.trim()) throw new Error('ENTER YOUR USN');
    const cred = await createUserWithEmailAndPassword(auth, f.email.trim(), f.password);
    try {
      await updateProfile(cred.user, { displayName: name });
      await setDoc(doc(db, 'users', cred.user.uid), {
        name, email: f.email.trim(), role: f.role,
        usn: f.role === 'student' ? f.usn.trim().toUpperCase() : '', createdAt: serverTimestamp()
      });
    } catch (e) { await deleteUser(cred.user).catch(() => {}); throw e; }
  }

  async function login(email, password, role) {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const s = await getDoc(doc(db, 'users', cred.user.uid));
    if (!s.exists() || s.data().role !== role) {
      const actual = s.exists() ? ROLES[s.data().role]?.title : null;
      await signOut(auth);
      throw new Error(actual ? `THIS ACCOUNT BELONGS TO ${actual} — USE THAT PANEL` : 'NO PLAYER PROFILE FOUND FOR THIS ACCOUNT');
    }
  }

  return <Ctx.Provider value={{ user, profile, booting, register, login, logout: () => signOut(auth), resetPassword: email => sendPasswordResetEmail(auth, email.trim()) }}>{children}</Ctx.Provider>;
}
