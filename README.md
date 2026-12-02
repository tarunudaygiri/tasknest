# TaskNest

TaskNest is a frontend-only project collaboration and progress tracker for student teams, team leaders and faculty guides. It uses React, Vite, React Router, Recharts and Lucide React. All records and the simulated login session are saved in this browser's localStorage.

## Run locally

1. Install Node.js 18 or newer.
2. In this folder, run `npm install`.
3. Run `npm run dev` and open the local URL printed in the terminal.

Create a production build with `npm run build`; preview it with `npm run preview`.

## Demo accounts

Use the demo account cards on the login screen. The password for each is `tasknest123`.

- Student: `student@tasknest.demo`
- Team leader: `leader@tasknest.demo`
- Faculty: `faculty@tasknest.demo`

Sign-up creates a local demo user. Forgot password is a client-side confirmation only. No backend, API, external authentication or AI service is used.

## Data

Projects, tasks, subtasks, comments, evidence metadata, activity, notifications, demo users and the current session persist in localStorage. Uploaded files stay in the browser; small images can be previewed in the task detail view. Use the profile menu to sign out. Browser storage is local to the current browser profile.
