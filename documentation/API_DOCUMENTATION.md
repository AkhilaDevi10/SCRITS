# SCITRS REST API Documentation

Base URL: `http://localhost:8080` (or your deployed backend URL)

## Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new Citizen (`fullName`, `email`, `password`, `phone`, `address`, `ward`)
- `POST /api/auth/login` — Authenticate and receive JWT token + user profile
- `GET /api/auth/me` — Get current authenticated user profile (Bearer JWT)
- `PUT /api/auth/profile` — Update profile fields or password (Bearer JWT)

## Complaints (`/api/complaints`)
- `GET /api/complaints/public-stats` — Public summary counts (`total`, `resolved`, `inProgress`, `submitted`)
- `GET /api/complaints/track/{code}` — Public tracking by unique `SCITRS-YYYY-XXXXX` ID
- `POST /api/complaints` — (`multipart/form-data`, Citizen) Create complaint with `title`, `category`, `description`, `locationAddress`, `ward`, `latitude`, `longitude`, `image`
- `GET /api/complaints/my` — (Citizen) List own complaints

## Admin (`/api/admin` — Requires `ROLE_ADMIN`)
- `GET /api/admin/complaints?status=&category=&search=` — Search & filter all complaints
- `GET /api/admin/stats` — Full analytics, resolution rate, category & priority breakdowns
- `PUT /api/admin/complaints/{id}/verify` — Verify a submitted complaint
- `PUT /api/admin/complaints/{id}/assign` — Assign worker (`workerId`, `priority`, `deadline`, `note`)
- `PUT /api/admin/complaints/{id}/status` — Update complaint status
- `GET /api/admin/workers` — List workers with active/completed task counts
- `POST /api/admin/workers` — Create a new worker account
- `POST /api/admin/notify` — Send custom notification to citizen or worker

## Worker (`/api/worker` — Requires `ROLE_WORKER`)
- `GET /api/worker/tasks` — List tasks assigned to the logged-in worker
- `PUT /api/worker/tasks/{id}/start` — Mark task `IN_PROGRESS`
- `PUT /api/worker/tasks/{id}/progress` — Add progress note to timeline
- `PUT /api/worker/tasks/{id}/complete` — (`multipart/form-data`) Upload `completionImage` & mark `RESOLVED`

## Notifications & Files
- `GET /api/notifications` — List user notifications
- `GET /api/notifications/unread-count` — Unread notification count
- `PUT /api/notifications/{id}/read` & `PUT /api/notifications/read-all` — Mark read
- `GET /api/files/{filename}` — Serve uploaded issue/completion images
- `POST /api/contact` — Submit Contact Us message
