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
- `GET /api/v1/health` — Returns service & MongoDB connection status.

### Authentication
- `POST /api/v1/auth/register` — Body: `{ name, email, password, role? }` (`role`: `user` | `partner`). Returns `{ user, token }`.
- `POST /api/v1/auth/login` — Body: `{ email, password }`. Returns `{ user, token }`.
- `POST /api/v1/auth/demo-login` — Body: `{ role }` (`user` | `admin` | `hotel_partner` | `transport_partner` | `travel_agent` | `customer_support` | `content_manager`). Returns `{ user, token }` with `isDemo: true` and 2h expiry.
- `POST /api/v1/auth/logout` — Protected (`Bearer <token>`).
- `GET /api/v1/auth/me` — Protected (`Bearer <token>`). Returns `{ user }`.

### Demo Sample Data
- `GET /api/v1/demo/:role` — Protected (`Bearer <token>`). Enforces `req.user.role === role` and returns isolated read-only sample data.

### AI Trip Planner
- `GET /api/v1/trips` — User/admin-authenticated. Returns saved itineraries belonging to the authenticated account.
- `POST /api/v1/trips/plan` — User/admin-authenticated. Generates a day-by-day itinerary from `{ destination, startDate, endDate, interests, pace, budget, travelers }`. Plans are limited to 14 days. Configure `AI_API_KEY` in `apps/backend/.env` using the backend environment example; the key remains server-side. If no key is set, the endpoint responds with `AI_NOT_CONFIGURED`. Demo sessions are read-only.
- `POST /api/v1/trips` — User/admin-authenticated. Persists a validated generated itinerary to the authenticated account.
- `GET /api/v1/trips/overview` — User/admin-authenticated. Returns only the authenticated account's trips, status counts, destination count, and next departure. User demo sessions receive isolated read-only sample trips.
- `GET /api/v1/trips/upcoming` — User-authenticated. Returns up to 3 trips owned by the caller, ordered by departure date, with `startDate >= today` (UTC). Demo users receive isolated read-only sample trips.
- `POST /api/v1/trips` — User-authenticated. Body: `{ title, destination, startDate, endDate }`; date fields use `YYYY-MM-DD`, departure must be today or later, and return date must be on or after departure. Demo sessions are read-only.

### Uploads
- `POST /api/v1/uploads/image` — Protected (`Bearer <token>`). `multipart/form-data` field `image` (JPEG, PNG, WebP, GIF; max 5MB). Returns `{ filename, originalName, mimeType, size, url }`.
