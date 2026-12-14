# MERN Task Manager

A beginner-friendly full-stack Task Manager built with **MongoDB, Express, React (Vite), and Node.js**, containerized with **Docker & Docker Compose**, automated with **GitHub Actions → Docker Hub**, and ready for **Render** deployment.

## Features
- Add a task (title + optional description)
- Display all tasks (with All / Active / Completed filters)
- Edit a task inline
- Mark a task as completed / incomplete
- Delete a task
- Centralized Express error handling and `/api/health` endpoint

## Project Structure

```text
mern-task-manager/
├── .github/workflows/ci-cd.yml  # GitHub Actions CI/CD workflow
├── backend/                     # Node.js + Express + Mongoose API
│   ├── src/
│   ├── tests/
│   └── Dockerfile
├── frontend/                    # React + Vite web app
│   ├── src/
│   └── Dockerfile
├── docker-compose.yml           # 3 services: mongodb, backend, frontend
├── .env.example                 # Environment variable template
└── README.md
```

---

## 1. Run Locally with Docker Compose

### Step 1: Configure `.env`
Copy `.env.example` to `.env` (if not already present):
```bash
cp .env.example .env
```

Default values in `.env`:
```env
NODE_ENV=development
BACKEND_PORT=5000
MONGO_URI=mongodb://mongodb:27017/taskmanager
FRONTEND_URL=http://localhost:3000
FRONTEND_PORT=3000
VITE_API_URL=http://localhost:5000/api
```

### Step 2: Build and Start All Containers
```bash
docker compose up -d --build
```

### Step 3: Verify Services
```bash
docker compose ps -a
```
Expected status:
- `mongodb`: `Up (healthy)`
- `backend`: `Up (healthy)`
- `frontend`: `Up`

Check endpoints:
- Frontend UI: `http://localhost:3000`
- Backend API root: `http://localhost:5000`
- Backend Health Check: `http://localhost:5000/api/health`
- Tasks API: `http://localhost:5000/api/tasks`

Stop containers (keeps MongoDB data in the `mongodb_data` volume):
```bash
docker compose down
```

---

## 2. Run Tests & Builds Locally (Without Docker)

### Backend Tests
```bash
cd backend
npm install
npm test
```

### Frontend Build
```bash
cd frontend
npm install
npm run build
```

---

## 3. GitHub Actions CI/CD → Docker Hub

The workflow in `.github/workflows/ci-cd.yml` runs on every push/PR to `main` or `master`:
1. Runs `npm test` in `backend/` and `npm run build` in `frontend/`.
2. Verifies Docker builds for both `backend` and `frontend` (`linux/amd64`).
3. On pushes to `main` or `master`, logs in to Docker Hub and pushes:
   - `<DOCKERHUB_USERNAME>/mern-task-backend:latest` & `:sha-<commit>`
   - `<DOCKERHUB_USERNAME>/mern-task-frontend:latest` & `:sha-<commit>`

### Required GitHub Repository Settings
Under **Settings → Secrets and variables → Actions**:
- **Secrets:**
  - `DOCKERHUB_USERNAME` — Your Docker Hub username
  - `DOCKERHUB_TOKEN` — Docker Hub Personal Access Token (Read & Write)
  - `RENDER_BACKEND_DEPLOY_HOOK` *(optional)* — Render Deploy Hook URL for backend
  - `RENDER_FRONTEND_DEPLOY_HOOK` *(optional)* — Render Deploy Hook URL for frontend
- **Variables:**
  - `VITE_API_URL` — Public HTTPS API URL for production builds (e.g., `https://mern-task-backend.onrender.com/api`)

---

## 4. Deploy to Render Using Docker Hub Images

1. **Create a MongoDB Database:**
   - Create a free MongoDB Atlas cluster (since Render does not offer managed MongoDB) and copy your `mongodb+srv://...` connection string.
2. **Deploy Backend Web Service:**
   - Render → **New → Web Service → Deploy an existing image from a registry**.
   - Image URL: `docker.io/<DOCKERHUB_USERNAME>/mern-task-backend:latest`
   - Health Check Path: `/api/health`
   - Environment Variables:
     - `NODE_ENV=production`
     - `PORT=5000`
     - `MONGO_URI=<your-mongodb-atlas-uri>`
     - `FRONTEND_URL=https://<your-frontend-service>.onrender.com`
3. **Update GitHub Variable & Rebuild Frontend Image:**
   - Set GitHub Actions Variable `VITE_API_URL=https://<your-backend-service>.onrender.com/api`.
   - Re-run GitHub Actions so the frontend Docker image bakes in the live Render backend URL.
4. **Deploy Frontend Web Service:**
   - Render → **New → Web Service → Deploy an existing image from a registry**.
   - Image URL: `docker.io/<DOCKERHUB_USERNAME>/mern-task-frontend:latest`
   - Environment Variables:
     - `PORT=3000`
5. *(Optional)* Copy both Render **Deploy Hook URLs** into GitHub Secrets (`RENDER_BACKEND_DEPLOY_HOOK`, `RENDER_FRONTEND_DEPLOY_HOOK`) for automatic redeploys on every push.
