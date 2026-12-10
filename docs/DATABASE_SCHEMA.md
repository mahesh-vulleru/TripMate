# TripMate — Database Schema

## Conventions
All Mongoose models use `baseSchemaOptions` (`apps/backend/src/models/baseSchemaOptions.ts`):
- `timestamps: true` (`createdAt`, `updatedAt`)
- `versionKey: false`
- `toJSON` virtual `id` string

## Collections

### `users`
| Field | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `name` | String | required, 2-80 chars | Trimmed |
| `email` | String | required, unique, lowercase | Indexed |
| `password` | String | required, min 8 chars, `select: false` | Hashed with `bcryptjs` |
| `role` | String | enum: `user`, `partner`, `admin` | Default: `user`, indexed |
| `avatarUrl` | String | optional | Uploaded image URL |
| `isActive` | Boolean | default: `true` | Soft-disable flag |
| `createdAt` | Date | auto | Mongoose timestamp |
| `updatedAt` | Date | auto | Mongoose timestamp |

### `trips`
| Field | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `userId` | ObjectId | required, ref `User` | Trip owner; indexed with `startDate` |
| `title` | String | optional, 2-80 chars | Used for manually created trips |
| `destination` | String | required, 2-120 chars | Destination for the trip or itinerary |
| `startDate` | String | required, `YYYY-MM-DD` | UTC date-only value; indexed with `userId` |
| `endDate` | String | required, `YYYY-MM-DD` | Must be on or after `startDate` |
| `interests` | String[] | optional, 1-8 entries | AI itinerary personalization preferences |
| `pace` | String | optional: `relaxed`, `balanced`, `packed` | Requested travel pace |
| `budget` | String | optional: `budget`, `moderate`, `premium` | Requested budget tier |
| `travelers` | Number | optional, 1-12 | Number of travelers |
| `summary` | String | optional, max 600 chars | AI-generated plan summary |
| `days` | Embedded day[] | optional, up to 14 | Each itinerary day has date, title, and activities |
| `createdAt` | Date | auto | Mongoose timestamp |
| `updatedAt` | Date | auto | Mongoose timestamp |
