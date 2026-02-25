# Challenge Cards — Monorepo

A mobile party game with Friends and Couple modes, 18+ content filtering, and admin-controlled ads.

## Stack

| Layer | Technology |
|---|---|
| Mobile | Flutter |
| Backend API | NestJS + Mongoose |
| Admin Panel | Next.js |
| Database | MongoDB 7 |
| Reverse Proxy | Nginx |
| Process Manager | PM2 |

## Monorepo Structure

```
challenge-cards/
├── apps/
│   ├── api/          # NestJS backend
│   ├── mobile/       # Flutter app (coming soon)
│   └── admin-web/    # Next.js admin panel (coming soon)
├── docker/
│   └── mongo/
│       └── mongo-init.js
├── nginx/
│   ├── nginx.conf
│   └── conf.d/
│       └── api.conf
├── docker-compose.yml
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- npm

### Local Development

```bash
# 1. Start MongoDB via Docker
docker compose up mongo -d

# 2. Install API dependencies
cd apps/api
npm install

# 3. Configure environment
cp .env.example .env
# Edit .env with your values

# 4. Start API in dev mode
npm run start:dev
```

### Docker (Full Stack)

```bash
# Copy and configure env
cp apps/api/.env.example apps/api/.env

# Build and start all services
docker compose up --build -d

# View logs
docker compose logs -f api
```

## API Reference

### Base URL
```
http://localhost:3001/api
```

### Public Endpoints (no auth required)

| Method | Path | Description |
|---|---|---|
| GET | `/api/public/config` | App configuration (ads, version) |
| GET | `/api/public/packs` | Active packs (`?mode=friends&ageRating=all`) |
| GET | `/api/public/packs/:id` | Single pack |
| GET | `/api/public/cards` | Published cards (`?packId=&ageRating=`) |
| GET | `/api/public/cards/:id` | Single card |

### Auth Endpoints

| Method | Path | Description |
|---|---|---|
| POST | `/api/admin/auth/login` | Login → returns JWT |
| POST | `/api/admin/auth/register` | Create admin user (admin role only) |
| GET | `/api/admin/auth/users` | List admin users (admin role only) |

### Admin Endpoints (JWT required)

| Method | Path | Description |
|---|---|---|
| GET | `/api/admin/packs` | List all packs |
| POST | `/api/admin/packs` | Create pack |
| GET | `/api/admin/packs/:id` | Get pack |
| PUT | `/api/admin/packs/:id` | Update pack |
| DELETE | `/api/admin/packs/:id` | Delete pack |
| GET | `/api/admin/cards` | List all cards |
| POST | `/api/admin/cards` | Create card |
| GET | `/api/admin/cards/:id` | Get card |
| PUT | `/api/admin/cards/:id` | Update card |
| DELETE | `/api/admin/cards/:id` | Delete card |
| GET | `/api/admin/config` | Get app config |
| PUT | `/api/admin/config` | Update app config (adsEnabled, skipLimit, minAppVersion) |
| POST | `/api/admin/publish` | Publish cards & bump contentVersion (`?packId=` optional) |

### Login Example

```bash
curl -X POST http://localhost:3001/api/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"yourpassword"}'
```

### Authenticated Request Example

```bash
curl http://localhost:3001/api/admin/packs \
  -H "Authorization: Bearer <your_jwt_token>"
```

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `PORT` | API server port | `3001` |
| `MONGODB_URI` | MongoDB connection string | — |
| `JWT_SECRET` | JWT signing secret | — |
| `JWT_EXPIRES_IN` | JWT expiry duration | `7d` |
| `CORS_ORIGINS` | Comma-separated allowed origins | `*` |

## VPS Deployment (PM2)

```bash
# On your VPS
cd apps/api
npm install
npm run build

# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## Schemas

### Pack
- `slug` · `title{th,en}` · `description{th,en}`
- `mode`: `friends | couple`
- `ageRating`: `all | 18+`
- `isActive` · `coverImageUrl` · `sortOrder`

### Card
- `packId` (ref Pack) · `type`: `question | dare | vote | punishment | bonus`
- `text{th,en}` · `tags` · `difficulty`: `easy | medium | hard`
- `ageRating`: `all | 18+` · `isActive`
- `status`: `draft | review | published`

### AppConfig
- `adsEnabled` · `skipLimit` · `contentVersion` · `minAppVersion`

### AdminUser
- `email` · `passwordHash` · `role`: `admin | editor` · `isActive`
