# MediSlot Clinic Appointment Booking System

MediSlot is a React and Express/MongoDB appointment platform.

## Project structure

- `frontend/`: Vite React frontend
- `backend/`: Express API, Mongoose models, middleware, cache and events

## MongoDB setup

1. Install and start MongoDB locally, or create a MongoDB Atlas cluster.
2. Copy `backend/.env.example` to `backend/.env`.
3. Set `MONGO_URI`, `JWT_SECRET`, and `PORT=5000`.
4. Run `npm run seed` from `backend/` to create three doctors and a doctor login:
   - Email: `doctor@medislot.com`
   - Password: `doctor123`

## Run instructions

### Backend

```powershell
cd backend
npm install
npm run seed
npm start
```

The backend starts with `node server.js` (or `npm start`) on `http://localhost:5000`.

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Copy `frontend/.env.example` to `frontend/.env` if required. The default API URL is `http://localhost:5000/api/v1`.

## API maturity

This API reaches **Richardson Level 2**. It uses resource-oriented URLs and HTTP verbs for operations, plus standard status codes for success and error responses. It is not Level 3 because it does not provide hypermedia controls (HATEOAS).

## Lazy-loading bundle evidence

| Build | Main JS bundle |
|---|---|
| Before lazy loading | Record in your exam run before changing to `React.lazy` |
| After lazy loading | 270.09 kB (85.51 kB gzip) |

`DoctorPanel` is loaded through `React.lazy` and `Suspense`; Vite emits it as a separate chunk named similarly to `DoctorPanel-[hash].js`.

## Cache response-time evidence

| Request | MISS/HIT | Response time (ms) |
|---|---|---|
| 1 | MISS | Record |
| 2 | MISS | Record |
| 3 | MISS | Record |
| 1 | HIT | Record |
| 2 | HIT | Record |
| 3 | HIT | Record |

Average MISS: ___ ms. Average HIT: ___ ms.

Interpretation: ___

## Database validation evidence

Record one example here (for example, the 409 duplicate email or a Mongoose ValidationError shown in Postman): ___

## Scaling analysis

With three backend instances behind a load balancer, each instance would have a separate node-cache, so cache MISS/HIT state and cache invalidation differ between instances; use Redis or another shared cache with a shared TTL and invalidation key. A separate in-process EventEmitter is also instance-local, so a reminder emitted by one instance is not delivered by listeners on other instances; use a shared queue or pub/sub worker system such as RabbitMQ or Redis. The read-then-write clash check is also race-prone across instances; use an atomic database constraint or unique index such as a compound unique key on doctorId, date, timeSlot and active appointments, plus transaction/retry handling. These replacements keep each API instance stateless and move shared state to MongoDB or external infrastructure.
