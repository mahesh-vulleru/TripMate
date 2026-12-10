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
| `userId` | ObjectId | required, references `users` | Owner; indexed with creation date |
| `destination` | String | required, max 120 chars | Destination for the itinerary |
| `startDate` | String | required, ISO date | Inclusive trip start date |
| `endDate` | String | required, ISO date | Inclusive trip end date |
| `interests` | String[] | 1-8 entries | Personalization preferences |
| `pace` | String | `relaxed`, `balanced`, `packed` | Requested travel pace |
| `budget` | String | `budget`, `moderate`, `premium` | Requested budget tier |
| `travelers` | Number | 1-12 | Number of travelers |
| `summary` | String | required, max 600 chars | AI-generated plan summary |
| `days` | Embedded day[] | one per trip date, max 14 | Each day includes date, title, and activities |
| `createdAt` | Date | auto | Mongoose timestamp |
| `updatedAt` | Date | auto | Mongoose timestamp |
