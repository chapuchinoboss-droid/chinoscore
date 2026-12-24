# ChinoScore

ChinoScore is a responsive football livescores web app built with React, Vite, and Express. It has a distinctive light paper layout with orange accents, fixtures, date navigation, live filtering, favorites, and standings.

## Features
- Fixtures for yesterday, today, and tomorrow
- Live-only filtering and match status display
- Save favorite matches in browser local storage
- League standings for Premier League, La Liga, Serie A, and Bundesliga
- API-Football integration with server-side API key handling
- Demo mode clearly labels sample data
- Responsive mobile layout
- Docker deployment configuration for Render

## Run locally
Install Node.js 22 or newer.

```bash
npm install
npm --prefix client install
npm --prefix server install
cp .env.example .env
```

Set `API_FOOTBALL_KEY` in `.env` to your API-Football key. Then run:

```bash
npm run dev
```

The client runs on Vite and proxies `/api` requests to Express on port 4100.

## Production
```bash
npm run build
npm start
```

Dockerfile and render.yaml are provided. On Render, add the secret environment variable `API_FOOTBALL_KEY`. The health check is `/api/health`.

**Important:** Without a valid API key, the interface shows sample preview fixtures, not real live scores. API access quotas and coverage depend on your API-Football plan.