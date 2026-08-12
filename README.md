# Remainder

Remainder is a responsive reminder and daily routine app built with React and Vite. It is currently deployed as a frontend-only PWA with local persistence, browser notifications, and install support.

## Features

- Daily task dashboard with progress tracking
- Create, edit, delete, and restore reminder tasks
- Mark reminders complete with completion timestamps
- Chronological task ordering by scheduled time
- Today, tomorrow, future, overdue, and completed task states
- Automatic cleanup of completed/past history older than 2 days
- Local persistence via `localStorage`
- Browser notification support where the platform allows it
- PWA install support with offline-friendly assets
- Responsive layout for desktop and mobile

## Tech Stack

- React 19
- Vite 8
- React Router
- Tailwind CSS 4
- vite-plugin-pwa
- lucide-react

## Architecture

This repository currently uses a frontend-only architecture.

- Data persistence: browser `localStorage`
- Backend/API: not required for the current build
- Database: not required for the current build

If you later want cross-device sync or team sharing, you can add a backend and Supabase PostgreSQL without changing the UI structure too much.

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start the development server:

   ```bash
   npm run dev
   ```

3. Open the local URL printed by Vite.

## Environment Variables

This version does not require secrets.

`.env.example` is included for future expansion and documents the expected variable names:

- `VITE_API_URL`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## Development Commands

```bash
npm install
npm run dev
npm run build
npm run preview
npm run start
npm run lint
```

## Production Build

Build the app with:

```bash
npm run build
```

Vite outputs the production bundle to `dist/`.

## Deployment

### Frontend: Vercel

1. Push the repository to GitHub.
2. Import the GitHub repository into Vercel.
3. Use the default Vite build command:

   ```bash
   npm run build
   ```

4. Set the output directory to `dist` if Vercel does not auto-detect it.
5. Keep SPA routing enabled through `vercel.json`.

### Backend / Database

No backend or external database is configured in the current app. If you add one later, use environment variables and keep secrets out of the frontend bundle.

## Notifications

The app uses browser notifications and the installed PWA service worker when the browser supports them.

- Users must grant notification permission.
- Some browsers and mobile operating systems restrict background notifications.
- For best results, install the PWA on a supported device and keep the browser permissions enabled.

## Repository Hygiene

- `.env` files are ignored
- `dist/` is ignored
- `.env.example` is committed for documentation only
