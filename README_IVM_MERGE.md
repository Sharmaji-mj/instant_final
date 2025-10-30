
# Instant VM — Merge Add-on

This adds **ivm-api** (FastAPI) to your existing project, without changing your current login/register screens.

## Start (PowerShell / CMD)
```bash
copy services\ivm-api\.env.example services\ivm-api\.env
notepad services\ivm-api\.env   # set JWT_SECRET and (later) AWS_* values
docker compose -f docker-compose.ivm.yml up --build
```

**Base URL:** http://localhost:8010  
Endpoints: `/chat/plan`, `/chat/accept`, `/vms`, `/vms/{id}/start|stop|restart`, `/app-store`, `/env`

Auth defaults to `AUTH_MODE=passthrough` so your UI can call it immediately.  
To tie to your JWT, set `AUTH_MODE=jwt` and forward `Authorization: Bearer <token>`.
