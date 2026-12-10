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

### My Trips
- `GET /api/v1/trips` — User/admin-authenticated. Returns only trips owned by the authenticated account. User demo sessions receive isolated sample trips.
- `POST /api/v1/trips` — User/admin-authenticated. Creates a trip from `{ title, destination, startDate, endDate }`; dates use `YYYY-MM-DD` and the end date must be on or after the start date.
- `DELETE /api/v1/trips/:tripId` — User/admin-authenticated. Deletes only a trip owned by the authenticated account. Returns `404` for missing or non-owned trips. Demo sessions cannot create or delete trips.

### Uploads
- `POST /api/v1/uploads/image` — Protected (`Bearer <token>`). `multipart/form-data` field `image` (JPEG, PNG, WebP, GIF; max 5MB). Returns `{ filename, originalName, mimeType, size, url }`.
