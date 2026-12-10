# Contributing to TripMate

## Adding a New Backend Feature
1. Create a folder under `apps/backend/src/modules/<feature>/`.
2. Add `<feature>.schema.ts` (Zod), `<feature>.controller.ts`, and `<feature>.routes.ts`.
3. Use `asyncHandler`, `validate()`, `authenticate`, and `authorize()` as needed.
4. Mount the router in `apps/backend/src/app.ts` under `/api/v1/<feature>`.
5. Add unit/integration tests in `<feature>.test.ts`.

## Adding a New Frontend Feature
1. Create a folder under `apps/frontend/src/features/<feature>/`.
2. Use `apiClient` from `@/lib/api` and UI primitives from `@/components/ui/`.
3. Register routes inside the appropriate role layout in `apps/frontend/src/App.tsx`.
4. Run `npm run typecheck`, `npm run lint`, and `npm run test` before opening a PR.
