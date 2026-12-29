# NextIF Ambassador Portal

The NextIF Ambassador Portal provides a workspace for managing ambassador programs and participating in them. Administrators manage program activities, while ambassadors can track assignments, attend events and communicate with the team.

## Features

### Administration

- View program dashboards and ambassador information
- Manage ambassador onboarding and the admin directory
- Create tasks and review submissions
- Manage events and attendance
- Review complaints and publish announcements

### Ambassador workspace

- View personal dashboard and assigned tasks
- Submit task responses and supporting materials
- Browse events and attendance information
- View reports, messages and announcements
- Submit complaints and update profile details

### Shared features

- Account login and password recovery
- Profile management
- Notifications and responsive navigation

## Technology stack

- React 19 and TypeScript
- Vite
- Tailwind CSS 4
- React Router
- Zustand
- Axios
- Framer Motion

## Getting started

### Prerequisites

- Node.js 22 or newer
- npm
- A running NextIF backend instance

### Installation

```bash
npm ci
```

### Environment variables

Copy `.env.example` to `.env` and fill in the values for your environment.

```bash
cp .env.example .env
```

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Backend API base URL. Defaults to `http://localhost:3000/api/v1` when unset. |
| `VITE_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name for profile image uploads. |
| `VITE_CLOUDINARY_UPLOAD_PRESET` | Cloudinary upload preset for profile image uploads. |

The Cloudinary variables are required for profile image uploads. Vite exposes `VITE_` variables to the browser, so do not put secrets in them. Restart the development server after changing `.env`.

```bash
npm run dev
```

Open the local URL displayed by Vite.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and create a production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Project structure

```text
src/
  api/          Backend API client
  components/   Reusable interface components and layouts
  pages/        Dashboard and feature screens
  routes/       Application navigation
  store/        Shared application state
  test/         Test setup
  utils/        Utility functions
  App.tsx       Application entry component
  index.css     Global styles and theme
public/         Static assets
```

