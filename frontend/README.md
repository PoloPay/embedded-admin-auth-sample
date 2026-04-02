# Frontend Reference

This folder contains the static embedded admin sample:

- `index.html`
- `style.css`
- `script.js`

Purpose:

- read query params from the page URL
- authenticate the embedded app
- expose example `window.parent.postMessage` actions for `toast` and `immersive-mode`

Run this service from the repository root:

```bash
npm run start:frontend
```

Default URL:

- `http://localhost:8083`

Main inputs:

- `restaurant_id`
- `app_id`

The root README is the primary guide for setup, auth flow, and integration details:

- [root README](/Users/jchomali/Desktop/Polo/Dev/FE_EmbeddedAppSample/README.md)
