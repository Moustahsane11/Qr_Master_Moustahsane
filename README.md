# Qr_Master_Moustahsane

A glassmorphic, SaaS-quality QR code studio built with React + Vite. Auto-generates as you type, validates inputs, scans with camera/upload (including Wi-Fi payloads), and exports crisp PNGs with dark/light awareness and smooth motion.

## Quick start

```bash
npm install
npm run dev
```
Open http://localhost:5173.

### Backend API (optional)
- Configure `VITE_API_BASE_URL` in a `.env` file (e.g. `http://localhost:5248/api`).
- When set, each generation is POSTed to `/qr/generate` and each scan to `/qr/scan`.
- If the API is unreachable, the UI keeps working and shows a toast.

## Architecture
```
src/
  assets/        brand assets (logo)
  components/    UI building blocks (forms, preview, toggles, toasts, scan panel, wifi helper)
  hooks/         theme + toast + debounce utilities
  services/      qrService (generation, download, clipboard) + api client
  utils/         validation + nanoid + content helpers
  styles/        global design tokens + glassmorphism styles
  App.jsx        composition of the experience
  main.jsx       Vite entry point
```

**Why this structure is professional**
- Separation of concerns: QR logic in `services/`; UI components stay lean and reusable.
- Hooks encapsulate shared state (theme, toasts, debounce) to avoid prop drilling.
- Centralized design tokens in CSS variables for instant theming (light/dark) and consistent radii/shadows.
- Assets isolated; swapping branding is zero-touch on code.
- Vite for fast HMR, modern ESM, and optimized builds.

## Features delivered
- Glassmorphic/neumorphic card layout with gradient orbs and depth.
- Auto-generate on input change (debounced) + manual generate.
- Input validation with friendly messaging and error badge.
- Loading animation during render work.
- Download QR as PNG with smart filename.
- Copy original text, clear state, responsive layout.
- Dark/light mode toggle persisted to localStorage.
- Smooth framer-motion transitions and micro-interactions.
- Adjustable size, colors, and error-correction levels.
- Camera + image upload QR scanning via `jsQR`, with Wi-Fi payload detection.
- Wi-Fi helper to build `WIFI:` QR strings (SSID/security/password).

## Extending
- Add surface components in `components/` and import in `App.jsx`.
- Extend `qrService` for SVG/PDF exports without touching UI.
- Plug analytics or API calls in `services/api.js` while keeping UI contracts stable.

## Scripts
- `npm run dev` – start dev server
- `npm run build` – production build
- `npm run preview` – preview built assets

Enjoy building!
