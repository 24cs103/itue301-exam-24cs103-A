# SwiftParcel Courier Booking & Tracking System

CHARUSAT ITUE301 Advanced Web Development Frameworks — Set A.

## Task 1: React Component Architecture, Routing and State

The frontend implementation is in `/frontend` and uses React, Vite and React Router.

## Task 2: API Consumption, Lazy Loading and Measured Performance

- Environment configuration in `frontend/.env.example` (`VITE_API_URL=http://localhost:5000`).
- `MyParcelsPage` fetches `GET /api/v1/parcels/my` with `Authorization: Bearer <token>`, `AbortController`, loading/error states, 401 logout & redirect, client-side status dropdown filtering, and `PATCH /api/v1/parcels/:id/cancel`.
- `BookParcelPage` populates origin hubs from `GET /api/v1/hubs` and submits parcel bookings to `POST /api/v1/parcels`, displaying the server-returned `trackingId` while preserving live estimated charge calculation.
- `AgentPanel` is restricted to `agent` role users and lazy-loaded via `React.lazy()` and `Suspense` (`Loading agent tools…`).

### Measured Performance (Vite Production Build)

| Build Mode | Main JS Bundle | AgentPanel Chunk | Notes |
| --- | --- | --- | --- |
| Before lazy loading (eager `AgentPanel`) | `283.49 kB` (`88.36 kB` gzip) — `dist/assets/index-3XZDWwTh.js` | Included in main bundle | Single JS chunk emitted |
| After lazy loading (`React.lazy` + `Suspense`) | `284.87 kB` (`88.99 kB` gzip) — `dist/assets/index-CgNKwNBy.js` | `0.79 kB` (`0.41 kB` gzip) — `dist/assets/AgentPanel-C8rNa6YY.js` | Separate `AgentPanel` chunk loaded only when `/agent` is opened (includes Vite async preload runtime in main bundle) |

### Lazy Loading Verification Evidence

- Production `vite build` emits a separate chunk (`dist/assets/AgentPanel-*.js`) outside the main entry bundle.
- In Chrome/Chromium DevTools **Network** tab (tested with **Slow 3G** throttling), `AgentPanel-*.js` is **not** requested on `/` or `/my-parcels`; it downloads only upon navigating to `/agent`, displaying the `"Loading agent tools…"` `Suspense` fallback while the chunk transfers.

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

## Build and lint

```bash
npm run lint
npm run build
```
