# SCITRS Deployment & Android APK Guide

## 1. Database (MongoDB Atlas — Free Tier)
1. Create a free cluster at MongoDB Atlas.
2. Create a database user and allow network access (`0.0.0.0/0` for cloud backends).
3. Copy your `MONGODB_URI` connection string (e.g. `mongodb+srv://user:pass@cluster.mongodb.net/scitrs_db`).

## 2. Backend (Render / Railway)
1. Push the `SCITRS/` folder to a GitHub repository.
2. Create a new Web Service on Render or Railway pointing to the `backend/` directory.
3. Build command: `mvn clean package -DskipTests`
4. Start command: `java -jar target/scitrs-backend-1.0.0.jar`
5. Set Environment Variables:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `CORS_ALLOWED_ORIGINS=https://your-frontend.vercel.app`

## 3. Frontend PWA (Vercel / Netlify)
1. Import the GitHub repository in Vercel or Netlify with root directory `frontend/`.
2. Set Environment Variable:
   - `REACT_APP_API_URL=https://your-backend-url.onrender.com`
3. Build command: `npm run build` | Output directory: `build`
4. Once deployed over HTTPS, open the URL on Android Chrome or iOS Safari and tap **"Add to Home Screen"** / **"Install App"** to install SCITRS as a full-screen mobile app.

## 4. Generating an Android APK (Optional)
Using your deployed HTTPS PWA URL:
1. Visit **PWABuilder** (`https://www.pwabuilder.com/`) and enter your deployed Vercel/Netlify URL.
2. Select **Package for Stores -> Android** to generate a signed Trusted Web Activity (TWA) `.apk` / `.aab` without changing your React + Spring Boot stack.
