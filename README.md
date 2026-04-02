# Polo Embedded Admin Auth Sample

Minimal Polo external app embedded admin sample with frontend auth flow, backend token verification, and host app messaging.

This repository is a minimal integration sample that demonstrates two things:

1. how an embedded admin page authenticates a restaurant app
2. how the embedded page sends messages to `window.parent`

It is intentionally small and focused. It is useful as a reference implementation for external developers, not as a production-ready auth service.

## License

This project is licensed under the MIT License. See [`LICENSE`](LICENSE).

## Architecture

The project contains exactly two local services:

- frontend static app on `http://localhost:8083`
- backend auth service on `http://localhost:8084`

The frontend is plain HTML, CSS, and vanilla JavaScript.

The backend is a minimal TypeScript + Express API used to verify the restaurant token and set the auth cookie.

## Prerequisites

- Node.js 18+ recommended
- npm
- access to the required Polo auth credentials

## Local Setup

1. Install dependencies from the repository root:

```bash
npm install
```

2. Create `backend/.env` using `backend/.env.example` as a starting point.

Minimal example:

```env
POLO_APP_API_KEY=your-polo-app-api-key
AUTH_COOKIE_SECRET=your-local-cookie-secret
```

Optional values:

```env
PORT=8084
FRONTEND_ORIGIN=http://localhost:8083
```

Notes:

- the backend currently loads env vars from `backend/.env`
- if `PORT` is omitted, the backend defaults to `8084`
- if `FRONTEND_ORIGIN` is omitted, CORS defaults to `http://localhost:8083`

## Run Commands

All commands are run from the repository root.

```bash
npm run start:frontend
```

Serves the frontend on `http://localhost:8083`.

```bash
npm run start:backend
```

Starts the backend on `http://localhost:8084`.

```bash
npm run dev
```

Starts both services together.

```bash
npm run type-check
```

Runs backend TypeScript checking.

## Frontend Query Parameters

The frontend page accepts:

- `restaurant_id` required
- `app_id` required

Example:

```text
http://localhost:8083/?restaurant_id=123&app_id=abc
```

If either required query param is missing, the page shows an invalid configuration error instead of trying to authenticate. This parameters are automatically added by Polo when the page is embedded as the app page.

## Authentication Flow

The sample uses a simple two-step auth flow:

1. The frontend reads `restaurant_id` and `app_id` from the URL.
2. The frontend requests a restaurant auth token from the Polo public auth API.
3. The frontend sends that token to the local backend at `POST /auth/v1/polo/frontend`.
4. The backend verifies the token and sets the local auth cookie.
5. Once that succeeds, the frontend enables the parent-window message buttons.

The backend also exposes `POST /auth/v1/restaurants/authorize` for local auth proxying, but the current frontend implementation requests the authorize token directly from the Polo public auth endpoint.

## Backend API Surface

The backend exposes:

- `POST /auth/v1/restaurants/authorize`
- `POST /auth/v1/polo/frontend`


`POST /auth/v1/restaurants/authorize`

- accepts `restaurantId` and `appId`
- proxies the authorize request upstream

`POST /auth/v1/polo/frontend`

- accepts `token` and `restaurantId`
- verifies the token
- sets the `appRestCookie` auth cookie

## Parent Window Messages

Once authentication succeeds, the frontend can send two example messages to the parent window.

Toast:

```js
window.parent.postMessage(
    {
        type: "toast",
        data: {
            type: "success",
            message: "Hello from the embedded admin sample."
        }
    },
    "*"
);
```

Immersive mode:

```js
window.parent.postMessage(
    {
        type: "immersive-mode",
        data: {
            enabled: true
        }
    },
    "*"
);
```

When the page runs outside an iframe, these messages become no-ops and the UI explains that no host app is listening.

## Troubleshooting

Missing or invalid env vars:

- verify that `backend/.env` exists
- verify `POLO_APP_API_KEY` and `AUTH_COOKIE_SECRET` are present

Auth failures:

- verify the `restaurant_id` and `app_id` query params are valid
- verify the Polo auth service and credentials are correct

Cookie or CORS issues:

- ensure the frontend is running on `http://localhost:8083`
- ensure the backend is running on `http://localhost:8084`
- ensure `FRONTEND_ORIGIN` matches the frontend URL if you override it

Parent messages do nothing:

- this is expected when the page is opened directly instead of inside an iframe through the Polo Admin Portal.

## Additional References

- [frontend README](/Users/jchomali/Desktop/Polo/Dev/FE_EmbeddedAppSample/frontend/README.md)
- [backend README](/Users/jchomali/Desktop/Polo/Dev/FE_EmbeddedAppSample/backend/README.md)
