# HelpDesk

HelpDesk is a React/Vite frontend for an ASP.NET Core support-ticket API.

## Configure the API

Set `VITE_API_BASE_URL` to the origin of the API, without an endpoint path:

```env
VITE_API_BASE_URL=https://localhost:7002
```

Copy `.env.example` to `.env.local` and change the value if your API runs elsewhere. The API must allow the frontend origin through its CORS policy and present a certificate trusted by the browser.

## Run locally

```sh
npm install
npm run dev
```

## Build and lint

```sh
npm run build
npm run lint
```

Authentication uses `POST /api/User/register` and `POST /api/User/login`. The JWT is kept in `sessionStorage` for the current browser session and sent as a bearer token for ticket requests. Ticket views, status counts, pagination, creation, updates, and deletion use the documented `/api/Tickets` API; the backend remains responsible for role access and ticket ownership.
