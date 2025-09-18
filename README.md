# ED Hex + CQRS + Digital Twin — UI (Vite + Tailwind)

A React UI to drive your scaffold: assign missions (write), inspect the read model, and push telemetry to the Digital Twin.

## Dev (no CORS pain)
The UI proxies to your backends:
- `/cmd`  → `http://localhost:8081`
- `/proj` → `http://localhost:8082`
- `/twin` → `http://localhost:8083`

```bash
npm install
npm run dev
# open http://localhost:5173
```

## Production (Docker)
Builds static assets and serves with Nginx. The Nginx config also reverse-proxies `/cmd`, `/proj`, `/twin` to localhost.
```bash
docker compose up --build -d
# open http://localhost:8080
```

> If Docker on Linux cannot resolve `host.docker.internal`, change it to your host IP in `nginx.conf`.

## Customize endpoints
In the UI, keep defaults (`/cmd`, `/proj`, `/twin`) or type absolute URLs (e.g. `http://api:8081`).

## Stack
- Vite + React + TypeScript
- TailwindCSS
- Lucide icons, Recharts, Framer Motion
- Minimal shadcn-like components in `src/components/ui/*` (no external generator needed)

## Notes
- Ensure your backends are running (8081/8082/8083). Health checks are available in the UI header.
- If you prefer absolute URLs in dev, enable CORS in your Spring Boot apps. With the proxy, it’s not needed.
