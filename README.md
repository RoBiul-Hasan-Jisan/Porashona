# Porashona CSE

Don't just watch. Understand. Experiment. Code. Build.

## Run it
Needs Node.js 22 or newer.

    npm install
    npm run dev        # http://localhost:3000

Checks: `npm test`, `npm run typecheck`, `npm run build`.
`node --experimental-strip-types scripts/verify-examples.ts` runs every lesson example
(needs python3, gcc, g++ and a JDK; written for Linux/macOS).

## Accounts
Sign-in uses **Firebase Authentication**; users, progress and exam results are stored in **MongoDB**.
Everything on the site is free. Exams need a sign-in so the certificate has a name.

Setup: copy `.env.example` to `.env`, fill it in, enable Email/Password in Firebase, then `npm run dev`.
If your MongoDB is Atlas, allow your server's IP address under Network Access.
The `NEXT_PUBLIC_` values are built into the site, so rebuild after changing them.

- Sign up on the site, then make yourself admin with `npm run admin -- you@example.com`. The panel is at `/admin`.
- `npm run seed` creates demo accounts (student, new student, admin). Remove them with
  `npm run seed -- --remove` before going live.
- The database name is `porashona` unless `DATABASE_NAME` says otherwise. Do not share it with Amni.
- After updating by unzipping over an older copy, run `npm run cleanup`.

## Operating Systems lessons
One lesson per topic, written for this project. Lessons that match a chapter of *Operating Systems: Three Easy
Pieces* link to it. Edit `content/operating-systems/*.md`, then run `npm run content`.

## Running code
JavaScript runs in the visitor's browser (Web Worker, 4 s limit). For C, C++, Python and Java,
copy `.env.example` to `.env.local` and set `JUDGE0_URL` to a Judge0 CE compatible sandbox.
The language IDs are in `app/api/execute/route.ts`; check them against your instance's `/languages`.
The route was tested against a stand-in server, not a real Judge0 instance.
Before going public, replace its in-memory rate limit with a shared one.

## Structure
    app/          routes (App Router)
    components/   UI, grouped by feature; visualizers/ holds the simulators
    lib/data/     courses, lessons, exercises, roadmaps, resources
    lib/utils/    pure algorithm, OS and ML logic (unit tested)
    lib/services/ progress storage, code execution, judge interface
    lib/types/    data models

## Adding a lesson
Add an `L("slug", "Title", minutes, {...})` entry to a file in `lib/data/`. Routes, search,
progress and navigation pick it up. Remove the topic from that course's `planned` list.

## Content from Amni
Reference lessons converted from the Amni project are in `lib/data/notes/` (one JSON file per course:
text, tables, code and quizzes), listed in `lib/data/notes-index.json` and grouped into courses by
`lib/data/imported.ts`. The mascot and scenery in `public/` also come from Amni.

- These lessons are English only, and their code samples were not run by `verify-examples.ts`.
- Diagrams and custom visualizers from Amni were not ported; some diagram labels remain as plain text.
- Amni's sign-in, billing, pathway tests, Skill Passport and disk simulator were not brought over.

## Current limits
- Lessons are drafts and need review by someone who teaches these subjects.
- Topics listed as "planned" have no lessons yet; C, C++, Java, JavaScript, TypeScript and SQL have one starter lesson each.
- Bangla covers navigation, key headings and each lesson's core concept, not full lesson text.
- No online judge or contribution server.
- Diagrams are custom SVG and HTML; React Flow was not needed.
- `components/ui` is written in shadcn/ui style; `components.json` lets you add more with its CLI.
- `npm audit` reports advisories in DOMPurify, which Monaco Editor bundles inside its own files. Update `monaco-editor` when a release ships a patched copy.

## Demo accounts (local only)

`npm run demo` starts the dev server with one-click demo accounts held in memory; your real database is not used.
Plain `npm run dev` shows them too when Firebase is not configured. After `npm run seed`, the sign-in page under
`npm run dev` lists the real demo accounts (the password is kept in `demo-accounts.json`). For that reason
`npm run dev` listens on this computer only. Demo accounts are never shown in production.
