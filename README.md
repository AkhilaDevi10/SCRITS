# SCITRS — Smart Community Issue Tracking & Resolution System

**Community Service Project (III B.Tech I Semester • Batch A1)**

SCITRS is a mobile-first, PWA-enabled civic issue management platform connecting **Citizens, Municipal Authorities (Admins), and Field Workers**.

The application helps citizens report community problems, upload photographs, track complaints, and receive updates. Administrators can manage complaints and assign tasks to field workers, while workers can update progress and submit resolution reports.

## Technology Stack

- **Frontend:** React.js 18, React Router v6, HTML5, CSS3, JavaScript, PWA (Manifest + Service Worker)
- **Backend:** Java 17, Spring Boot 3.2.5, Spring Security (JWT), Spring Data MongoDB, REST APIs
- **Database:** MongoDB (`scitrs_db`)
- **Tools:** VS Code, Git & GitHub, Node.js, npm, Maven

## Project Structure

```text
SCITRS/
├── frontend/          # React.js PWA application
├── backend/           # Java Spring Boot REST API
├── database/          # MongoDB indexes and schema documentation
├── documentation/     # API and deployment guides
└── README.md
```

## Local Setup & Run Commands (Windows / VS Code)

### Prerequisites

1. Java JDK 17+ (`java -version`)
2. Apache Maven 3.8+ (`mvn -version`)
3. Node.js 18+ and npm (`node -v`, `npm -v`)
4. MongoDB Community Server running on `localhost:27017` or MongoDB Atlas.

### 1. Initialize Database

```bash
mongosh < database/init-mongo.js
```

Note: If configured, `DataSeeder.java` automatically creates demo users and sample complaints when the database is empty.

### 2. Run Spring Boot Backend

```bash
cd backend
cp .env.example .env
mvn spring-boot:run
```

Backend URL: `http://localhost:8080`

### 3. Run React.js Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm start
```

Frontend URL: `http://localhost:3000`

## Demo Credentials

The following credentials are available if demo users are configured in the database seeder.

| Role | Email | Password |
|---|---|---|
| Admin | admin@scitrs.gov | Admin@123 |
| Worker 1 | ramesh.worker@scitrs.gov | Worker@123 |
| Worker 2 | suresh.worker@scitrs.gov | Worker@123 |
| Citizen | citizen@scitrs.gov | Citizen@123 |

## Main Features

### 1. Citizen Module
- Citizen registration and login.
- Submit complaints with category and description.
- Upload complaint photographs.
- Add GPS coordinates and address.
- Generate unique complaint tracking IDs.
- Track complaint status.

### 2. Admin Module
- View and manage complaints.
- Verify reported issues.
- Assign complaints to field workers.
- Set complaint priority and deadlines.
- Monitor complaint resolution.
- Export complaint analytics as CSV (if implemented).

### 3. Field Worker Module
- View assigned complaints.
- Start assigned tasks.
- Update complaint progress.
- Add progress notes.
- Upload completion photographs.
- Submit resolution reports.

### 4. Complaint Tracking
- Track complaints using unique complaint IDs.
- View complaint status.
- Monitor the complaint resolution timeline.
- Receive status updates.

## Testing Checklist

- Register a new citizen account.
- Log in using valid credentials.
- Submit a complaint with category, photograph, and location.
- Verify complaint ID generation.
- Log in as Admin and review complaints.
- Assign complaints to field workers.
- Log in as Worker and update task progress.
- Upload completion photographs.
- Track complaints using their unique IDs.
- Verify complaint status updates.

## Project Objective

The main objective of SCITRS is to provide a transparent, efficient, and user-friendly digital platform for reporting and resolving community issues. It improves communication between citizens, municipal authorities, and field workers while promoting accountability and faster issue resolution.

---

**Developed as part of the Community Service Project — III B.Tech I Semester, Batch A1.**