# Portfolio

The code behind [farrazhadyan.my.id](https://farrazhadyan.my.id): a portfolio site with an admin panel, a Go API, and a backup copy that keeps the site open when my server is down.

This is a cleaned-up copy of the private repository I deploy from. Deployment settings, analytics, and uploaded files are left out.

## What it does

- **Editable content.** Projects, experience, skills, and the bio live in PostgreSQL and are edited from an admin panel, so changing the text does not need a deployment.
- **Contact form.** Messages are saved to the database, then announced on Telegram with retries. A failed notification never loses a message.
- **Stays open during outages.** A Cloudflare Worker asks my server first and serves a saved copy when the server cannot answer.

## Stack

| Part | Built with |
|---|---|
| `backend/` | Go, Gin, GORM, PostgreSQL |
| `frontend/` | React 19, Vite, Framer Motion, nginx |
| `backup-site/` | Cloudflare Workers, Node.js |

## Where to look first

- [`backup-site/src/handler.js`](backup-site/src/handler.js) decides between the server and the saved copy. Reads time out after five seconds, and writes are never cut off or repeated.
- [`backend/handlers/notify.go`](backend/handlers/notify.go) sends the notification, retries temporary failures, and keeps the bot token out of the logs.
- [`backend/middleware/ratelimit.go`](backend/middleware/ratelimit.go) limits login attempts and messages per visitor.
- [`backend/config/config.go`](backend/config/config.go) stops the server from starting in release mode with default secrets.
- [`frontend/src/components/ProjectGallery.jsx`](frontend/src/components/ProjectGallery.jsx) is the swipeable gallery in the project dialog.

## Run it

With Docker:

```bash
cp .env.example .env
docker compose up -d --build
```

The site opens at `http://localhost:3000` and the admin panel at `http://localhost:3000/admin/login`. The login comes from `ADMIN_USER` and `ADMIN_PASS` in `.env`; change them before putting the site online. A new database starts with sample content.

Without Docker, you need Go 1.26, Node.js 24, and PostgreSQL:

```bash
cd backend && go run .                     # http://localhost:8080
cd frontend && npm ci && npm run dev       # http://localhost:5173
```

## Tests

```bash
cd backend && go vet ./... && go test ./...
cd frontend && npm ci && npm run lint
cd backup-site && npm test
```

The backend's database tests are skipped unless `TEST_DATABASE_URL` points to a PostgreSQL database. They run in a transaction that is rolled back:

```bash
TEST_DATABASE_URL="host=localhost port=5450 user=postgres password=postgres dbname=portfolio sslmode=disable" go test ./...
```

Port 5450 is the database started by Docker Compose.
