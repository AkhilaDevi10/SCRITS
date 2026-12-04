# SCITRS — Smart Community Issue Tracking & Resolution System

**Community Service Project (III B.Tech I Semester • Batch A1)**

SCITRS is a mobile-first, PWA-enabled civic issue management platform connecting **Citizens**, **Municipal Authorities (Admins)**, and **Field Workers**.

## Technology Stack
- **Frontend:** React.js 18, React Router v6, HTML5, CSS3, JavaScript, PWA (`manifest.json` + Service Worker)
- **Backend:** Java 17, Spring Boot 3.2.5, Spring Security (JWT), Spring Data MongoDB, REST APIs
- **Database:** MongoDB (`scitrs_db`)
- **Tools:** VS Code, Git & GitHub, Node.js & npm, Maven

## Project Structure
```
SCITRS/
├── frontend/          # React.js PWA application
├── backend/           # Java Spring Boot REST API
├── database/          # MongoDB indexes & schema docs
├── documentation/     # API & Deployment guides
└── README.md
```

## Local Setup & Run Commands (Windows / VS Code)

### Prerequisites
1. **Java JDK 17+** (`java -version`)
2. **Apache Maven 3.8+** (`mvn -version`)
3. **Node.js 18+ & npm** (`node -v`, `npm -v`)
4. **MongoDB Community Server** running on `localhost:27017` (or MongoDB Atlas URI)

### 1. Initialize Database
```bash
mongosh < database/init-mongo.js
```
*(Note: On first startup, `DataSeeder.java` automatically seeds demo users and sample complaints if the database is empty.)*

### 2. Run Spring Boot Backend
```bash
cd backend
cp .env.example .env
mvn spring-boot:run
```
Backend starts on `http://localhost:8080`.

### 3. Run React.js Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm start
```
Frontend opens on `http://localhost:3000`.

## Demo Credentials (Seeded Automatically)
| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@scitrs.gov` | `Admin@123` |
| **Worker 1** | `ramesh.worker@scitrs.gov` | `Worker@123` |
| **Worker 2** | `suresh.worker@scitrs.gov` | `Worker@123` |
| **Citizen** | `citizen@scitrs.gov` | `Citizen@123` |

## Testing Checklist
- Register a new Citizen or sign in with demo credentials.
- Submit a complaint with category, photo, and GPS/address to receive a unique `SCITRS-YYYY-XXXXX` ID.
- Log in as Admin to verify, assign a worker with priority/deadline, and export CSV analytics.
- Log in as Worker to start the task, add progress notes, and upload a completion photo.
- Track the complaint ID publicly at `/track` to verify the 6-stage visual timeline.
