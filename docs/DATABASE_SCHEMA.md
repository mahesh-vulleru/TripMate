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
| `userId` | ObjectId | required, references `users` | Trip owner; indexed with start date |
| `title` | String | required, 2-80 chars | Trimmed trip name |
| `destination` | String | required, 2-120 chars | Trimmed destination |
| `startDate` | String | required, ISO date | Inclusive travel start date |
| `endDate` | String | required, ISO date | Inclusive travel end date; on or after start date |
| `createdAt` | Date | auto | Mongoose timestamp |
| `updatedAt` | Date | auto | Mongoose timestamp |
