# TripMate — Master Blueprint

## 1. Architecture Overview
TripMate is structured as an npm workspaces monorepo:
- `apps/frontend`: React 19 + Vite + TypeScript + Tailwind CSS + Shadcn UI + Zustand + Axios
- `apps/backend`: Node.js + Express + TypeScript + Mongoose (MongoDB) + JWT + Zod + Multer

## 2. Design System
TripMate uses a **Cream, Golden-Yellow, and Charcoal** palette defined via CSS variables in `apps/frontend/src/index.css` and Tailwind tokens in `apps/frontend/tailwind.config.ts`:
- **Cream** (`#FAF6EC`, `#FFFDF8`): Primary canvas and card surfaces
- **Golden-Yellow** (`#EAB308`, `#F3C64F`): Primary actions, highlights, and focus rings
- **Charcoal** (`#181818`, `#242424`): High-contrast typography and Admin navigation

## 3. Role-Based Layouts & Routing
- `PublicLayout` (`/` , `/login`, `/register`, `/unauthorized`)
- `UserLayout` (`/dashboard` — roles: `user`, `admin`)
- `PartnerLayout` (`/partner` — roles: `partner`, `admin`)
- `AdminLayout` (`/admin` — roles: `admin`)

## 4. Security & Middleware
- `helmet` for HTTP security headers
- `cors` restricted to `CORS_ORIGIN`
- `express-rate-limit` on `/api`
- `zod` request validation (`validate` middleware)
- `authenticate` & `authorize(...roles)` for JWT + RBAC
- Centralized `AppError` + `errorHandler`
