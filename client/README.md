# CloudOps Desk frontend

React and Vite frontend for the CloudOps Desk incident management application. For backend setup, MongoDB configuration, API details and testing results, see the [project README](../README.md).

## Local development

Install dependencies and create a local configuration file:

```bash
npm install
cp .env.example .env
npm run dev
```

`VITE_API_URL` defaults to `http://localhost:5000/api` when unset. Start the backend separately, then open the URL printed by Vite. Vite variables are exposed to browser code; do not put secrets in them.

## Checks

```bash
npm run lint
npm run build
npm run preview
```

`preview` serves the production build locally. The frontend stores the JWT in `localStorage`, where injected JavaScript can access it; logout removes the local token but does not revoke it server-side.
