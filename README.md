# MJC admin panel

React (Vite). `npm run dev` opens it at http://localhost:5173 and needs `mjc-api` running. `npm run build` makes the version that `mjc-api` serves at http://localhost:5000.

On Vercel it is a project of its own; `middleware.js` passes `/api` and `/media` on to `mjc-api`. Settings and steps: see the README of `mjc-api`.
