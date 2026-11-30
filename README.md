# StudyPath AI 🚀

**AI = Study Partner, Teacher = Guru**

An interactive single-page web app for a school exhibition stall demonstrating how AI can make studying smarter — without replacing teachers.

---

## How to Run

1. **Just open `index.html`** in Chrome, Edge, or Firefox. No server needed.
2. For best experience, go fullscreen (**F11**) on a 1920×1080 display.
3. Everything works **offline** after the first load (fonts will use system fallback if offline).

---

## Controls

| Key / Action | What it does |
|---|---|
| **R** | Reset demo to welcome screen (for the next visitor) |
| **Back arrow** (top-left) | Go to previous screen |
| **🔇 button** (top-right) | Toggle click sounds (off by default) |
| **Drag on 3D scene** | Rotate the staircase |
| **Auto-reset** | Returns to welcome after 60s of inactivity |

---

## What to Customize

Open **`data.js`** and edit these lines at the top:

```javascript
const STUDENT_NAME  = "Your Name";      // ← your name
const STUDENT_CLASS = "10";             // ← your class
const SCHOOL_NAME   = "Your School Name"; // ← your school
```

### Changing the Chapter / PYQ Data

The `CHAPTERS` array in `data.js` holds all the demo data. Each chapter has:
- `name` — chapter title
- `years` — array of exam years (e.g. `[2015, 2016, ..., 2024]`)
- `topics` — array of topic objects

Each topic needs:
- `name` — topic name
- `yearsAppeared` — how many years it appeared in PYQ (out of 10)
- `averageMarks` — average marks when it appears
- `studyTimeHours` — estimated hours to study this topic
- `yearGrid` — `{ 2015: true/false, 2016: true/false, ... }`
- `sampleQuestions` — array of sample PYQ question strings

**Chunks are auto-assigned** based on `yearsAppeared`:
- ≥ 8 → Chunk A (Must Do)
- 5–7 → Chunk B (Should Do)
- < 5 → Chunk C (Nice to Have)

---

## File Structure

```
website school/
├── index.html      ← open this in a browser
├── style.css       ← all styles, animations, responsive
├── data.js         ← demo PYQ data (edit this!)
├── scene.js        ← Three.js 3D staircase + particles
├── app.js          ← screen logic, plan generation, tracker
├── lib/
│   ├── three.min.js      ← Three.js r128 (local)
│   └── OrbitControls.js  ← orbit controls (local)
└── README.md       ← this file
```

---

## Tech Stack

- **HTML / CSS / JavaScript** — no build step, no framework
- **Three.js r128** — 3D staircase, particles, orbit controls
- **Google Fonts** — Poppins + Inter (cached, system fallback)

---

## Credits

Built for the CBSE school exhibition theme: *"How to use AI in Education"*.
