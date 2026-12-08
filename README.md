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

## Task 3: Express REST API, Middleware Pipeline and JWT Authentication

### Backend Folder Structure

```text
backend/
├── server.js
├── package.json
├── .env.example
├── config/
│   └── db.js
├── models/
│   ├── Customer.js
│   ├── Hub.js
│   └── Parcel.js
├── middleware/
│   ├── requestLogger.js
│   ├── authGuard.js
│   ├── authorize.js
│   ├── validateParcel.js
│   └── errorHandler.js
├── routes/
│   ├── authRoutes.js
│   ├── hubRoutes.js
│   └── parcelRoutes.js
└── controllers/
    ├── authController.js
    ├── hubController.js
    └── parcelController.js
```

### Installation & Setup

1. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Ensure MongoDB is installed and running locally on `mongodb://127.0.0.1:27017` (or configure a MongoDB Atlas connection string).
3. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=replace_with_a_secure_secret
   ```
4. Start the backend server:
   ```bash
   npm start
   # or with auto-reload during development
   npm run dev
   ```

### REST API Endpoints (`/api/v1`)

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a new customer (`bcrypt` password hash, always assigns `customer` role, `201` / `409` duplicate email) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate customer/agent and issue 1-hour JWT (`{ id, role }`) |
| `GET` | `/api/v1/hubs` | Public | List available courier hubs |
| `PATCH` | `/api/v1/hubs/:id` | Agent | Toggle hub `isOperational` flag |
| `POST` | `/api/v1/parcels` | Customer | Validate parcel payload (`validateParcel`) and create parcel (`201` with `trackingId` & `charge`) |
| `GET` | `/api/v1/parcels/my` | Customer | Fetch parcels belonging to `req.user.id`, newest first |
| `PATCH` | `/api/v1/parcels/:id/cancel` | Owner only | Cancel parcel owned by `req.user.id` (`403` if not owner) |
| `PATCH` | `/api/v1/parcels/:id/status` | Agent | Update parcel transit status |

### Richardson Maturity Model

**Level 2 (Resources + HTTP Verbs + Status Codes):**
The SwiftParcel API models domain entities with dedicated resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses appropriate HTTP verbs (`GET`, `POST`, `PATCH`) along with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It sits at Level 2 rather than Level 3 because responses return structured JSON payloads without HATEOAS hypermedia navigation links.
