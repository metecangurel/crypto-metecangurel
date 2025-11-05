# Crypto Intelligence Platform

Production-ready full-stack crypto analytics platform featuring Node.js + TypeScript backend, React + Vite frontend, Redis caching, PostgreSQL persistence (not fully implemented yet), and BullMQ workers. The Binance liquidation stream → Redis → Socket.IO → React flow is fully implemented end-to-end.

## Project Structure

```text
.
├── README.md
├── .env.example
├── backend/
│   ├── package.json
│   ├── tsconfig.json
│   ├── jest.config.js
│   ├── src/
│   │   ├── config/
│   │   │   └── env.ts
│   │   ├── interfaces/
│   │   │   └── binance.ts
│   │   ├── services/
│   │   │   ├── liquidationStore.ts
│   │   │   ├── redisClient.ts
│   │   │   └── socketServer.ts
│   │   ├── utils/
│   │   │   └── binanceParser.ts
│   │   ├── workers/
│   │   │   └── binanceLiquidationWorker.ts
│   │   ├── server/
│   │   │   └── app.ts
│   │   ├── __tests__/
│   │   │   ├── binanceParser.test.ts
│   │   │   └── liquidationStore.test.ts
│   │   └── index.ts
│   └── ...
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── hooks/
│   │   │   └── useLiquidations.ts
│   │   ├── components/
│   │   │   └── LiquidationTable.tsx
│   │   └── styles/
│   │       └── index.css
│   └── ...
├── infra/
│   └── README.md
├── docker-compose.yml
├── backend.Dockerfile
└── frontend.Dockerfile
```

## Implemented Flow

1. **Binance Liquidation Worker** connects to the public futures liquidation stream, handles reconnects with exponential backoff, and sends heartbeat pings to stay subscribed.
2. **Normalization** transforms the Binance payload into a consistent `LiquidationEvent` format.
3. **Redis Store** persists the most recent liquidations globally and per-symbol, trimming to a bounded size for fast reads.
4. **Socket.IO Gateway** pushes normalized events to connected frontend clients in real time.
5. **React Dashboard** listens for `liquidation` events and renders a tailwind-styled table of the latest activity.

## Getting Started

### Requirements

- Node.js 20+
- pnpm / npm
- Redis (local or managed)
- PostgreSQL (for historical storage in future milestones)

### Backend

```bash
cd backend
npm install
npm run dev
```

The server listens on `PORT` (default `4000`). Configure environment variables via `.env` or `.env.local`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Set `VITE_API_URL` to the backend origin. Vite dev server proxies `/api` to the backend for REST calls.

### Full Self-Hosting Walkthrough

If you're deploying on your own VPS or bare-metal machine, follow the step-by-step [Self-Hosting Guide](docs/self-hosting-guide.md). It covers server provisioning, dependency installation, environment configuration, systemd services, Nginx TLS setup, and an optional Docker Compose workflow.

### Tests

```bash
cd backend
npm test
```

## Security & Observability Notes

- JWT-based auth scaffolding prepared via environment configuration; extend with middleware + RBAC per route.
- Add Prometheus metrics endpoint (`/metrics`) and structured logging (e.g., pino) in subsequent iterations.
- Health check implemented at `/health`.

## Next Steps

- Integrate BullMQ worker queues for background jobs (alerts, historical ingestion).
- Implement data ingestion for on-chain metrics, whale tracking, and news aggregation with deduplication + sentiment.
- Extend frontend with role-based views, push notifications, and charting via Apache ECharts or LightweightCharts.
- Persist liquidation history into PostgreSQL, exposing analytics APIs.
