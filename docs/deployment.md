# Deployment (Railway)

Everything runs in **one Railway project**, deployed from this one GitHub repo:

| Service    | What it is                         | Builds from                         |
| ---------- | ---------------------------------- | ----------------------------------- |
| `frontend` | Next.js (`next start`)             | `frontend/railway.json`             |
| `backend`  | NestJS API + Socket.IO             | `backend/railway.json`              |
| `Postgres` | Railway PostgreSQL                 | Railway template                    |
| `Redis`    | Railway Redis                      | Railway template                    |

Both app services build from the **repo root** (they need `packages/shared`) and each
redeploys only when its own folder, `packages/shared` or the lockfile changes (watch paths
in its `railway.json`).

```
browser ──https──▶ frontend ──/api/v1/* (private network)──▶ backend ──▶ Postgres, Redis
   └──────────────wss (Socket.IO, token auth)───────────────▶ backend
```

- **REST** goes to the frontend's own `/api/v1`, which Next.js forwards to the backend over
  Railway's private network. The refresh cookie therefore belongs to the frontend's site
  and is never a third-party cookie.
- **Socket.IO** connects straight to the backend's public domain (WebSockets cannot go
  through the forwarding). It authenticates with the access token, not the cookie.
- **Migrations** run before every backend deploy (`prisma migrate deploy`); a failed
  migration stops the deploy and the old version keeps running.

## One-time setup

The service names below (`frontend`, `backend`, `Postgres`, `Redis`) are used by the
variable references, so keep them exactly.

1. **Create the project.** Railway → New Project → *Deploy from GitHub repo* →
   `niroj-meshram/play-my-playlist`. Rename the created service to **`backend`**.
2. **Add the frontend.** In the project: *Create* → *GitHub Repo* → the same repo. Rename
   it to **`frontend`**.
3. **Add the databases.** *Create* → *Database* → **PostgreSQL**, then again → **Redis**.
4. **Point each app service at its config file** (Settings → *Config-as-code* → *Railway
   config file*): `backend` → `/backend/railway.json`, `frontend` → `/frontend/railway.json`.
   Leave *Root Directory* empty (repo root). Production branch: `main`.
5. **Public domains** (Settings → *Networking* → *Generate Domain*):
   `backend` on port **4000**, `frontend` on port **3000**.
6. **Variables** (each service → *Variables* → *Raw Editor*), then deploy both.

### `backend` variables

```
NODE_ENV=production
PORT=4000
DATABASE_URL=${{Postgres.DATABASE_URL}}
REDIS_URL=${{Redis.REDIS_URL}}
FRONTEND_ORIGIN=https://${{frontend.RAILWAY_PUBLIC_DOMAIN}}
TRUST_PROXY_HOPS=1
JWT_ACCESS_SECRET=<paste the output of: openssl rand -base64 48>
YOUTUBE_API_KEY=<your YouTube Data API v3 key>
```

Optional: `YOUTUBE_REGION_CODE=IN` (drops region-blocked videos at submission).

### `frontend` variables

```
PORT=3000
NEXT_PUBLIC_API_URL=/api/v1
NEXT_PUBLIC_SOCKET_URL=https://${{backend.RAILWAY_PUBLIC_DOMAIN}}
API_INTERNAL_URL=http://${{backend.RAILWAY_PRIVATE_DOMAIN}}:${{backend.PORT}}
```

All three app URLs are read **at build time**: after changing them, redeploy the frontend.

## Notes

- **YouTube API key**: Railway has no fixed outgoing IP, so the key must not be restricted
  to IP addresses. Restrict it to the *YouTube Data API v3* instead (Google Cloud Console →
  Credentials).
- **Secrets** live only in Railway variables, never in the repo.
- **`TRUST_PROXY_HOPS=1`**: requests reach the backend through exactly one proxy that sets
  the client IP (Railway's edge for Socket.IO; the frontend forwards REST headers
  unchanged). Per-IP rate limits depend on it.
- **One backend instance.** Do not scale `backend` to more replicas before sticky sessions
  are set up (docs/architecture.md §13).
- **Checking a deploy**: `https://<frontend domain>/api/v1/health` returns
  `{"status":"ok", …}` through the forwarding.
- **Pull request previews** are not set up; Railway PR environments can be enabled later.
