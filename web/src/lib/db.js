import {
  addDoc, collection, doc, getDoc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where
} from 'firebase/firestore';
import { db } from './firebase';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I — easy to read out loud
const makeCode = () => Array.from({ length: 6 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
const live = (q, cb) => onSnapshot(q, s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), e => { console.error(e); cb([], e); });

/* ---------- contests (document id == join code, so codes are unique by construction) ---------- */
export async function createContest(profile, { title, mode, algorithm }) {
  for (let i = 0; i < 6; i++) {
    const code = makeCode();
    try {
      await setDoc(doc(db, 'contests', code), {
        joinCode: code, title: (title || '').trim() || 'CONTEST', mode, algorithm,
        mentorId: profile.uid, mentorName: profile.name, status: 'live', createdAt: serverTimestamp()
      });
      return code;
    } catch (e) { if (i === 5) throw e; /* collision with another mentor's code → retry */ }
  }
}
export const endContest = code => updateDoc(doc(db, 'contests', code), { status: 'ended' });

// Students: the contest if the code is valid and live, otherwise null.
export async function findContest(code) {
  try {
    const s = await getDoc(doc(db, 'contests', code.trim().toUpperCase()));
    return s.exists() ? { id: s.id, ...s.data() } : null;
  } catch { return null; }
}
export async function joinContest(profile, contest) {
  const ref = doc(db, 'contests', contest.id, 'members', profile.uid);
  const s = await getDoc(ref);
  if (!s.exists()) await setDoc(ref, { uid: profile.uid, name: profile.name, usn: profile.usn || '', joinedAt: serverTimestamp() });
}
export async function myContestScore(profile, code) {
  try { const s = await getDoc(doc(db, 'scores', `${code}_${profile.uid}`)); return s.exists() ? s.data() : null; } catch { return null; }
}

/* ---------- scores ---------- */
export async function saveScore(profile, r, contest) {
  const data = {
    uid: profile.uid, name: profile.name, usn: profile.usn || '',
    mode: r.mode, algorithm: r.algorithm, level: r.level || 1,
    score: Math.max(0, Math.round(r.score || 0)), correct: r.correct || 0, total: r.total || 0,
    elapsed: r.elapsed || 0, hints: r.hints || 0,
    contestId: contest ? contest.id : null, type: contest ? 'contest' : 'practice',
    createdAt: serverTimestamp()
  };
  // contest runs: deterministic id + create-only rule ⇒ exactly one scored attempt per student
  if (contest) { await setDoc(doc(db, 'scores', `${contest.id}_${profile.uid}`), data); return; }
  await addDoc(collection(db, 'scores'), data);
}

/* ---------- live subscriptions ---------- */
export const watchMyScores = (uid, cb) => live(query(collection(db, 'scores'), where('uid', '==', uid)), cb);
export const watchContestScores = (code, cb) => live(query(collection(db, 'scores'), where('contestId', '==', code)), cb);
export const watchContestMembers = (code, cb) => live(collection(db, 'contests', code, 'members'), cb);
export const watchMyContests = (uid, cb) => live(query(collection(db, 'contests'), where('mentorId', '==', uid)), cb);
