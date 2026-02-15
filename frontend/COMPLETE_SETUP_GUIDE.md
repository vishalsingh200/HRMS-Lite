# HRMS Lite - Complete Full-Stack Application Setup

Complete guide for setting up and running the HRMS Lite application (Backend + Frontend).

## 📦 Project Structure

```
hrms-lite/
├── backend/                 # FastAPI Backend
│   ├── main.py
│   ├── requirements.txt
│   ├── .env
│   └── ...
└── frontend/               # React Frontend
    ├── src/
    ├── public/
    ├── package.json
    └── ...
```

## 🚀 Complete Setup Guide

### Prerequisites

Before starting, ensure you have:
- ✅ Python 3.8+ installed
- ✅ Node.js 16+ and npm installed
- ✅ MongoDB (local or MongoDB Atlas account)
- ✅ Git installed

---

## Part 1: Backend Setup

### Step 1: Navigate to Backend Directory

```bash
cd backend
```

### Step 2: Create Virtual Environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux/Mac
python3 -m venv venv
source venv/bin/activate
```

### Step 3: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 4: Configure Environment

Create `.env` file:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# For Local MongoDB
MONGODB_URL=mongodb://localhost:27017

# For MongoDB Atlas (recommended)
MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/hrms_lite
```

### Step 5: Start Backend Server

```bash
uvicorn main:app --reload
```

Backend will run at: `http://localhost:8000`

API Documentation: `http://localhost:8000/docs`

### Step 6: Test Backend (Optional)

```bash
# In a new terminal
python test_api.py
```

Or visit: `http://localhost:8000/health`

---

## Part 2: Frontend Setup

### Step 1: Navigate to Frontend Directory

Open a **new terminal** and navigate to frontend:

```bash
cd frontend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment

Create `.env` file:

```bash
cp .env.example .env
```

Edit `.env`:

```env
VITE_API_URL=http://localhost:8000
```

### Step 4: Start Frontend Server

```bash
npm run dev
```

Frontend will run at: `http://localhost:3000`

---

## 🎯 Verify Everything Works

### 1. Check Backend Health

Open browser: `http://localhost:8000/health`

Should see:
```json
{
  "status": "healthy",
  "database": "connected"
}
```

### 2. Check Frontend

Open browser: `http://localhost:3000`

Should see the HRMS Lite dashboard

### 3. Test Full Flow

1. **Add an Employee:**
   - Go to Employees page
   - Click "Add Employee"
   - Fill form and submit

2. **Mark Attendance:**
   - Go to Attendance page
   - Click "Mark Attendance"
   - Select employee and mark as Present/Absent

3. **View Dashboard:**
   - Go to Dashboard
   - Should see updated statistics

---

## 🐳 Docker Setup (Alternative - Easier)

If you prefer Docker, use this method instead:

### Backend + MongoDB with Docker

```bash
cd backend
docker-compose up -d
```

This starts:
- FastAPI backend on port 8000
- MongoDB on port 27017
- Mongo Express UI on port 8081

### Frontend (still needs npm)

```bash
cd frontend
npm install
npm run dev
```

---

## 📊 MongoDB Atlas Setup (Recommended for Production)

### Step 1: Create Account

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Sign up for free account

### Step 2: Create Cluster

1. Click "Build a Database"
2. Choose **FREE** M0 tier
3. Select cloud provider and region
4. Click "Create"

### Step 3: Create Database User

1. Go to "Database Access"
2. Click "Add New Database User"
3. Create username and password
4. Set privileges: "Read and write to any database"

### Step 4: Whitelist IP

1. Go to "Network Access"
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (0.0.0.0/0)
4. Click "Confirm"

### Step 5: Get Connection String

1. Click "Connect" on your cluster
2. Choose "Connect your application"
3. Copy connection string
4. Replace `<password>` with your password
5. Add to backend `.env` file

---

## 🚢 Production Deployment

### Backend Deployment

**Option 1: Render (Free)**

1. Push backend code to GitHub
2. Go to [Render.com](https://render.com)
3. Create New Web Service
4. Connect GitHub repo
5. Set environment variables:
   - `MONGODB_URL`: Your MongoDB Atlas URL
6. Deploy!

**Option 2: Railway**

1. Go to [Railway.app](https://railway.app)
2. New Project → Deploy from GitHub
3. Select backend repo
4. Add environment variables
5. Deploy!

### Frontend Deployment

**Option 1: Vercel (Recommended)**

```bash
cd frontend
npm install -g vercel
vercel login
vercel
```

Set environment variable in Vercel dashboard:
- `VITE_API_URL`: Your deployed backend URL

**Option 2: Netlify**

1. Build the project:
```bash
npm run build
```

2. Drag `dist` folder to [Netlify](https://app.netlify.com)

3. Set environment variables:
   - `VITE_API_URL`: Your deployed backend URL

---

## 🔧 Common Issues & Solutions

### Issue 1: Backend Won't Start

**Error:** `Module not found`

**Solution:**
```bash
pip install --force-reinstall -r requirements.txt
```

### Issue 2: MongoDB Connection Failed

**Error:** `Database connection failed`

**Solution:**
- Check if MongoDB is running (local)
- Verify connection string in `.env`
- Check IP whitelist in MongoDB Atlas
- Ensure username/password are correct

### Issue 3: Frontend Can't Connect to Backend

**Error:** Network errors in browser console

**Solution:**
1. Verify backend is running: `curl http://localhost:8000/health`
2. Check `VITE_API_URL` in frontend `.env`
3. Verify CORS is enabled in backend `main.py`

### Issue 4: Port Already in Use

**Error:** `Port 8000 is already in use`

**Solution:**
```bash
# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:8000 | xargs kill -9
```

### Issue 5: npm Install Fails

**Error:** `npm ERR!`

**Solution:**
```bash
rm -rf node_modules package-lock.json
npm cache clean --force
npm install
```

---

## 📝 Development Workflow

### Terminal Setup

You need **2 terminal windows**:

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
uvicorn main:app --reload
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Making Changes

**Backend Changes:**
- Edit Python files
- Server auto-reloads (if using `--reload`)
- Test at `http://localhost:8000/docs`

**Frontend Changes:**
- Edit React components
- Vite hot-reloads automatically
- See changes at `http://localhost:3000`

---

## 🧪 Testing Checklist

Before deployment, verify:

### Backend Tests
- [ ] `/health` returns healthy status
- [ ] Can create employee via API
- [ ] Can mark attendance via API
- [ ] Swagger UI works at `/docs`
- [ ] Database saves data correctly

### Frontend Tests
- [ ] Dashboard loads without errors
- [ ] Can add employee through UI
- [ ] Can delete employee
- [ ] Can mark attendance
- [ ] Search filters work
- [ ] Date filters work in attendance
- [ ] Responsive design works on mobile
- [ ] Toast notifications appear

### Integration Tests
- [ ] Frontend can reach backend API
- [ ] Employee added in UI appears in backend
- [ ] Attendance marked in UI saves to database
- [ ] Dashboard statistics are accurate

---

## 📚 Quick Commands Reference

### Backend Commands
```bash
# Start development server
uvicorn main:app --reload

# Run tests
python test_api.py

# Seed sample data
python seed_data.py

# Start with Docker
docker-compose up -d
```

### Frontend Commands
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## 🎯 What to Submit

For your assignment, you need:

1. **Live Backend URL** (from Render/Railway)
   - Example: `https://hrms-api.onrender.com`

2. **Live Frontend URL** (from Vercel/Netlify)
   - Example: `https://hrms-lite.vercel.app`

3. **GitHub Repository** (with complete code)
   - Include both backend and frontend
   - Add README.md with setup instructions

---

## 📖 Documentation Links

- **Backend README**: See `backend/README.md`
- **Frontend README**: See `frontend/README.md`
- **API Documentation**: `http://localhost:8000/docs`
- **Deployment Guide**: See `backend/DEPLOYMENT.md`

---

## 💡 Pro Tips

### For Development
1. Use separate terminals for backend and frontend
2. Keep MongoDB Atlas dashboard open for monitoring
3. Use browser DevTools Network tab for debugging
4. Check backend logs for API errors

### For Deployment
1. Deploy backend first, get the URL
2. Update frontend `.env` with backend URL
3. Deploy frontend
4. Test the complete flow
5. Update backend CORS with frontend URL

### For Presentation
1. Seed sample data for demo: `python seed_data.py`
2. Prepare a few test employees
3. Show attendance marking
4. Demonstrate search and filters
5. Highlight responsive design

---

## 🆘 Getting Help

If you're stuck:

1. **Check logs**
   - Backend: Terminal output
   - Frontend: Browser console (F12)

2. **Test separately**
   - Backend: Use Swagger UI
   - Frontend: Check Network tab

3. **Verify configuration**
   - Environment variables
   - API URLs
   - Database connection

4. **Common fixes**
   - Restart servers
   - Clear browser cache
   - Reinstall dependencies

---

## ✅ Success Checklist

Your HRMS Lite is working correctly if:

- [ ] Backend starts without errors
- [ ] Frontend loads the dashboard
- [ ] Can create employees
- [ ] Can mark attendance
- [ ] Data persists in database
- [ ] Dashboard shows accurate statistics
- [ ] No errors in browser console
- [ ] Responsive design works
- [ ] Backend API is deployed
- [ ] Frontend app is deployed
- [ ] Both communicate correctly

---

## 🎉 Congratulations!

You now have a complete, production-ready HRMS Lite application!

**Stack Summary:**
- ✅ FastAPI backend with MongoDB
- ✅ React frontend with Tailwind CSS
- ✅ RESTful API design
- ✅ Modern UI/UX
- ✅ Production deployment ready
- ✅ Comprehensive documentation

---

**Need more help?** Check the detailed READMEs in backend and frontend directories.

**Ready to deploy?** Follow the deployment guide in `backend/DEPLOYMENT.md`

Good luck with your assignment! 🚀
