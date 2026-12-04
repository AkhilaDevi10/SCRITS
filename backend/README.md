# SCITRS Backend (Java 17 Spring Boot)

## Environment Variables
Configure in `.env` or your hosting platform:
- `PORT` (default: `8080`)
- `MONGODB_URI` (default: `mongodb://localhost:27017/scitrs_db`)
- `JWT_SECRET` (64+ char secret key)
- `CORS_ALLOWED_ORIGINS` (comma-separated frontend URLs)

## Run Locally
```bash
mvn spring-boot:run
```

## Build JAR
```bash
mvn clean package -DskipTests
java -jar target/scitrs-backend-1.0.0.jar
```
