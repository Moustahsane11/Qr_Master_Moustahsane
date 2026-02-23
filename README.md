# QR Master Frontend

A glassmorphic, SaaS-quality QR code studio built with React + Vite. Auto-generates as you type, validates inputs, and exports crisp PNGs with dark/light awareness and smooth motion.

## Quick start

```bash
npm install
npm run dev
```
Open http://localhost:5173.

### Backend API (optional)
- Configure `VITE_API_BASE_URL` in a `.env` file (e.g. `http://localhost:5248/api`).
- When set, every generation is posted to `/qr/generate` and every scan to `/qr/scan`.
- If the API is unreachable, the UI still works and shows a toast.

## Architecture

```
src/
  assets/        brand assets (logo)
  components/    UI building blocks (forms, preview, toggles, toasts)
  hooks/         theme + toast + debounce utilities
  services/      qrService (generation, download, clipboard)
  utils/         validation + nanoid helper
  styles/        global design tokens + glassmorphism styles
  App.jsx        composition of the experience
  main.jsx       Vite entry point
```

**Why this structure is professional**
- Separation of concerns: generation logic lives in `services/qrService.js`; visual components stay stateless and reusable.
- Hooks encapsulate cross-cutting state (theme, toasts, debouncing) keeping components lean.
- Styles centralized with CSS variables for theming + design tokens (radius, shadows, brand colors).
- Assets isolated; swapping branding is zero-touch on code.
- Vite tooling for instant HMR, fast builds, and modern ESM.

## Features delivered
- Glassmorphic/neumorphic card layout with gradient backdrop and soft depth.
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

## Design notes
- Typography: Space Grotesk with tight letter spacing for product feel.
- Color system: accent gradient (violet -> cyan) with glass layers and subtle noise orbs.
- Components use shared tokens (radius, blur, shadows) for visual cohesion.

## Extending
- Add new surface components inside `components/` and import into `App.jsx`.
- Extend `qrService` for additional export formats (SVG/PDF) without touching UI.
- Plug analytics or API calls in `services/` while keeping UI contract stable.

## Scripts
- `npm run dev` – start dev server
- `npm run build` – production build
- `npm run preview` – preview built assets

Enjoy building!
