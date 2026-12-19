# KERNEL ARCADE 🕹️

An 8-bit arcade for learning **Operating Systems** (upgraded from *CPU Rush*).
Nine server-graded game modes · warm pixel-art cabinet UI · Firebase logins · class contests with join codes.

🔗 **Live demo:** https://kernelarcade.netlify.app

| Panel | Role | What they do |
|-------|------|--------------|
| **ARCADE EXPLORERS** | student | Register freely, practise any game, or join a mentor's contest with a 6-character code |
| **ARCADE MENTORS** | mentor | Start contests, send join codes, review contest scores, and play any game to test it |

## 1 · Firebase setup (5 minutes, free Spark plan is enough)

1. <https://console.firebase.google.com> → **Add project**.
2. **Build → Authentication → Get started → Email/Password → Enable.**
3. **Build → Firestore Database → Create database** (production mode, any region).
   Open the **Rules** tab, paste the contents of [`firestore.rules`](firestore.rules), **Publish**.
4. **Project settings → Your apps → Web (`</>`)** → register an app → copy the config values.
5. Copy `.env.example` to `.env` and fill in the six `VITE_FIREBASE_*` values.

## 2 · Run it

```bash
npm install
npm run dev        # Node API on :3000 + Vite UI on http://localhost:5173
```

Single-server mode:

```bash
npm run build      # builds the React cabinet into web/dist
npm start          # http://localhost:3000  (serves UI + /api + /game)
```

Requires Node 18+.

## 2b · Deploy to Netlify

The cabinet is static, and the grading API runs as a Netlify Function (`netlify/functions/api.js`, config in `netlify.toml`).

1. Push the project to GitHub and **Add new site → Import from Git** in Netlify (build settings are read from `netlify.toml`).
   Or drag-and-drop does **not** work — the build and the function need Netlify's build step.
2. **Site configuration → Environment variables** — add all six values from your `.env`:
   `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`,
   `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` (the `.env` file itself is not uploaded), plus
   `SESSION_SECRET` = any long random string (signs game sessions).
3. **Deploys → Trigger deploy → Clear cache and deploy site.**
4. Firebase console → **Authentication → Settings → Authorized domains** → add your `*.netlify.app` domain.

Netlify CLI alternative: `npm i -g netlify-cli && netlify login && netlify deploy --build --prod`.

## 3 · How it works

1. **Explorers** and **Mentors** register on their own panel with just name / email / password (explorers also add their USN). No class or access code.
2. **Mentor → CONTESTS → START A CONTEST**: pick title, game and algorithm → gets a **join code** (copy code / copy invite).
3. **Explorer → JOIN CONTEST** → types the code → plays. The code is only needed for contests. One scored attempt per contest.
4. The mentor sees **only contest results**: live scoreboard (joined / done / avg / top), an EXPLORERS tab aggregating each student's
   contest history, CSV export, END CONTEST, and RELAUNCH (new code, same settings). Practice runs are never visible to mentors.
5. Mentors can open **PLAY / TEST GAMES** to try any game. Test runs are not saved anywhere.
6. Hints cost points (shown on screen immediately, and deducted again server-side from the final score).
7. The browser's ← button goes back one screen inside the app.

## 4 · Data model (Firestore)

```
users/{uid}                          name, email, role (student|mentor), usn
contests/{JOINCODE}                  title, mode, algorithm, mentorId, mentorName, status (live|ended)
contests/{JOINCODE}/members/{uid}    explorers who joined with the code
scores/{id}                          uid, name, usn, mode, algorithm, score, correct, total, elapsed, hints,
                                     contestId (null = practice), type, createdAt
                                     contest scores use id = {JOINCODE}_{uid} → one attempt per explorer (enforced by rules)
```

Access control lives in [`firestore.rules`](firestore.rules): practice scores are readable only by their owner; a contest score is
also readable by the mentor who owns that contest — and nobody else.

## 5 · Project layout

```
server.js                 Node API: /api/session, /api/submit (server-side grading), /api/leaderboard
web/src/                  React + Tailwind + Framer Motion cabinet
  components/             Cabinet, MarqueeLogo, ChaseTrack (Pac-Man), TitleScreen, PixelUI, Sprites
  screens/                AuthScreen, StudentHome, MentorHome, GameFrame
  lib/                    firebase, db (Firestore helpers), sfx (Web Audio), catalog, stats
web/public/game/          The 9 game modes (vanilla JS), re-skinned; embedded in the cabinet via iframe
firestore.rules           Firestore security rules
```

The cabinet hosts each game in an iframe (`/game/index.html?embed=1&mode=…`). The Node server grades the round; the
game page posts the graded result to the cabinet, which writes it to Firestore. Light/dark theme and CRT setting stay in sync.

## 6 · Known limitation

Scores are graded by the Node server, but the browser writes them to Firestore, so a determined student could forge a
write from the dev console (the rules cap the range and enforce one contest attempt, but can't verify the "real" value).
For high-stakes contests, have `/api/submit` write with the Firebase Admin SDK (or return a signed result) and tighten
the `scores` rule to accept only that.

## Credits

Game engine and the nine OS modes: **CPU Rush** by Mahesh Basavaraj (`web/public/game/algos.js`).
