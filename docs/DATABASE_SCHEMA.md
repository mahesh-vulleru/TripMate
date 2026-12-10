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
| `userId` | ObjectId | required, references `users` | Trip owner; indexed with `startDate` |
| `title` | String | optional, 2-80 chars | Trimmed name used for manually created trips |
| `destination` | String | required, 2-120 chars | Trimmed destination for the trip or itinerary |
| `startDate` | String | required, `YYYY-MM-DD` | Inclusive UTC date-only travel start date |
| `endDate` | String | required, `YYYY-MM-DD` | Inclusive UTC date-only travel end date; must be on or after `startDate` |
| `interests` | String[] | optional, 1-8 entries | AI itinerary personalization preferences |
| `pace` | String | optional enum: `relaxed`, `balanced`, `packed` | Requested travel pace |
| `budget` | String | optional enum: `budget`, `moderate`, `premium` | Requested budget tier |
| `travelers` | Number | optional, integer 1-12 | Number of travelers |
| `summary` | String | optional, 20-600 chars | AI-generated itinerary summary |
| `days` | Embedded day[] | optional, 1-14 entries | Each itinerary day contains `date`, `title`, and 2-6 activities |
| `createdAt` | Date | auto | Mongoose timestamp |
| `updatedAt` | Date | auto | Mongoose timestamp |

#### Embedded itinerary day

| Field | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `date` | String | required, `YYYY-MM-DD` | Must match the corresponding trip date |
| `title` | String | required, 2-100 chars | Trimmed itinerary-day title |
| `activities` | String[] | required, 2-6 entries | Each activity is 3-180 characters |