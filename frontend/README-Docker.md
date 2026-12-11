# Frontend setup

This frontend uses Next.js on port 3000 inside Docker.

## Docker Compose

Set the frontend service environment to:

```yaml
environment:
  BACKEND_INTERNAL_URL: http://backend:4000
```

Keep the port mapping:

```yaml
ports:
  - "3001:3000"
```

The browser calls `/api/...` on the frontend origin. Next.js proxies those requests to the backend over the Docker network, avoiding browser-side CORS and hard-coded localhost API URLs.

For running Next.js directly on your computer (outside Docker), set:

```powershell
$env:BACKEND_INTERNAL_URL="http://localhost:4000"
npm run dev
```

Open http://localhost:3000 when running directly, or http://localhost:3001 through Docker.

## Important

The backend must expose:
- `POST /api/auth/login`
- `POST /api/auth/signup`
- `GET /api/auth/me`
- `POST /api/screen`

The frontend expects login/signup responses to include `{ token, user }`, and `/api/auth/me` to include `{ user }`.
