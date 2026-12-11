# TripMate — API Documentation

Base URL: `/api/v1`

## Response Envelope

Success:

```json
{
  "success": true,
  "message": "Success",
  "data": {}
}
```

Error:

```json
{
  "success": false,
  "message": "Error description",
  "code": "ERROR_CODE"
}
```

## Endpoints

### Health

- `GET /api/v1/health` — Returns service and MongoDB connection status.

### Authentication

- `POST /api/v1/auth/register` — Body: `{ name, email, password, role? }` (`role`: `user` | `partner`). Returns `{ user, token }`.
- `POST /api/v1/auth/login` — Body: `{ email, password }`. Returns `{ user, token }`.
- `POST /api/v1/auth/demo-login` — Body: `{ role }` (`user` | `admin` | `hotel_partner` | `transport_partner` | `travel_agent` | `customer_support` | `content_manager`). Returns `{ user, token }` with `isDemo: true` and a 2-hour expiry.
- `POST /api/v1/auth/logout` — Protected (`Bearer <token>`).
- `GET /api/v1/auth/me` — Protected (`Bearer <token>`). Returns `{ user }`.

### Demo Sample Data

- `GET /api/v1/demo/:role` — Protected (`Bearer <token>`). Enforces `req.user.role === role` and returns isolated, read-only sample data.

### Trips and AI Trip Planner

All endpoints below require user or admin authentication. Demo sessions are read-only and cannot create, plan, or delete trips.

- `GET /api/v1/trips` — Returns trips belonging to the authenticated account. User demo sessions receive isolated sample trips.
- `GET /api/v1/trips/overview` — Returns the authenticated account’s trips, status counts, destination count, and next departure. User demo sessions receive isolated sample trips.
- `GET /api/v1/trips/upcoming` — Returns up to 3 of the caller’s trips with `startDate >= today` (UTC), ordered by departure date. Demo users receive isolated sample trips.
- `POST /api/v1/trips/plan` — Generates a day-by-day itinerary from `{ destination, startDate, endDate, interests, pace, budget, travelers }`. Plans are limited to 14 days. Configure `AI_API_KEY` in `apps/backend/.env` using the backend environment example; the key remains server-side. If no key is configured, the endpoint responds with `AI_NOT_CONFIGURED`.
- `POST /api/v1/trips` — Creates a basic trip using `{ title, destination, startDate, endDate }`, or saves a generated itinerary using `{ destination, startDate, endDate, interests, pace, budget, travelers, summary, days }`. Dates use `YYYY-MM-DD`; the start date must be today or later, and the end date must be on or after the start date. A saved itinerary must include exactly one day for each trip date.
- `DELETE /api/v1/trips/:tripId` — Deletes only a trip owned by the authenticated account. Returns `404` if the trip does not exist or is not owned by the caller.

### Uploads

- `POST /api/v1/uploads/image` — Protected (`Bearer <token>`). `multipart/form-data` field `image` (JPEG, PNG, WebP, GIF; max 5MB). Returns `{ filename, originalName, mimeType, size, url }`.