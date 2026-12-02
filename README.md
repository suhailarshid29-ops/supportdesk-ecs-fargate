# SupportDesk — IT Helpdesk Ticketing App

A small full-stack support ticket application built as a DevOps deployment project.

## Architecture

Browser → Nginx/React frontend → Express REST API → MongoDB

Docker Compose runs three services:
- `frontend`: React production build served by Nginx on `http://localhost:8080`
- `backend`: Express API on the internal Docker network, port `5001`
- `mongodb`: MongoDB 8 with a named persistent volume

## Run locally with Docker Compose

Requirements: Docker Desktop running.

From the project root:

```bash
docker compose up --build -d
docker compose ps
```

Open **http://localhost:8080**.

Check the API through the frontend proxy:

```bash
curl http://localhost:8080/health
curl http://localhost:8080/api/tickets
```

View logs:

```bash
docker compose logs -f backend
docker compose logs -f mongodb
```

Stop the application (database data is retained):

```bash
docker compose down
```

Remove containers and the database volume (permanently deletes local ticket data):

```bash
docker compose down -v
```

## Useful API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/tickets` | List tickets |
| POST | `/api/tickets` | Create a ticket |
| PATCH | `/api/tickets/:id` | Update ticket fields/status |
| DELETE | `/api/tickets/:id` | Delete a ticket |

Example create request:

```bash
curl -X POST http://localhost:8080/api/tickets \
  -H 'Content-Type: application/json' \
  -d '{"subject":"Laptop not working","requester":"Alex Morgan","department":"Operations","category":"Hardware","priority":"High","description":"Laptop will not boot."}'
```

## Notes for the DevOps project

- MongoDB data persists in the `supportdesk-mongo-data` named volume locally.
- Only the frontend port is published, and it is bound to `127.0.0.1` for local use.
- The backend and database communicate over a private Docker network.
- This Compose setup is for local development. For AWS, use a managed persistent database service rather than relying on Fargate task ephemeral storage.
- The UI shows demo preview data if the API is unavailable; created tickets are only persisted when the API is connected.
