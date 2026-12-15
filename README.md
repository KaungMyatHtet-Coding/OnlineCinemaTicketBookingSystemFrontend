# Celestix Cinema ? frontend

React and TypeScript client for a cinema booking and administration demo. It uses Vite, React Router, Tailwind CSS and shadcn-style components. The companion [Spring Boot backend](https://github.com/KaungMyatHtet-Coding/OnlineCinemaTicketBookingSystemBackend) supplies the API, booking rules and persistence.

## Local demo

Use Node.js 22 and npm, and start the backend in its **local** profile first. The backend README describes the isolated database and mocked integrations. In PowerShell:

```powershell
npm.cmd ci
$env:VITE_API_BASE_URL = 'http://127.0.0.1:8081/api/v1'
$env:VITE_LOCAL_DEMO = 'true'
npm.cmd run dev -- --host 127.0.0.1 --port 8082 --strictPort
```

Open `http://localhost:8082`. If a Windows repository is accessible through multiple drive aliases, use the same physical path for installation and builds. Local demo mode disables chatbot requests and uses demo payment placeholders; do not enter payment card details. Never put private API keys in `VITE_` variables: browser bundles expose them.

```powershell
.\node_modules\.bin\tsc.cmd --noEmit -p tsconfig.app.json
npm.cmd run build
```

Stop the development server with `Ctrl+C`. There is no frontend automated test script. User-reported local checks cover browsing, login, bookings, simulated payment, food and administration; see the backend's [Phase 1 recovery notes](https://github.com/KaungMyatHtet-Coding/OnlineCinemaTicketBookingSystemBackend/blob/main/PHASE1_RECOVERY.md).

## Architecture and limitations

Pages use React Router and call `/api/v1` through `src/lib/api.ts`; authenticated calls attach a bearer token. Catalog and showtime screens drive booking, profile and food-order flows; administrative screens call management APIs. The demo is intended for a trusted local machine. Server-side role enforcement and booking concurrency need further work. Local integration stubs are not a general network firewall, and browser/backend egress has not been independently verified for every path. Do not deploy publicly or use real cards with this version.
