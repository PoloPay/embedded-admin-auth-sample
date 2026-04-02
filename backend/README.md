# Backend Reference

This folder contains the minimal auth backend used by the sample frontend.

Purpose:

- accept auth-related requests from the local frontend
- verify the restaurant token
- set the local auth cookie

Default local port:

- `http://localhost:8084`

Available routes:

- `POST /auth/v1/restaurants/authorize`
- `POST /auth/v1/polo/frontend`

Cookie behavior:

- the backend sets `appRestCookie`
- cookie settings are configured for localhost development, not production hardening

Environment variables:

- required:
  - `POLO_APP_API_KEY`
  - `AUTH_COOKIE_SECRET`
- optional:
  - `PORT`
  - `FRONTEND_ORIGIN`

Env file location:

- `backend/.env`

Run this service from the repository root:

```bash
npm run start:backend
```

The root README is the main onboarding guide:

- [root README](/Users/jchomali/Desktop/Polo/Dev/FE_EmbeddedAppSample/README.md)
