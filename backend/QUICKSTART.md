# HRMS Lite Backend - Quick Start Guide

Get your HRMS Lite backend up and running in minutes!

## 🚀 Quick Start (3 Methods)

### Method 1: Docker (Easiest - Recommended)

Perfect if you have Docker installed. No need to install Python or MongoDB separately!

```bash
# 1. Clone repository
git clone <your-repo-url>
cd hrms-lite-backend

# 2. Start everything with Docker Compose
docker-compose up -d

# 3. Check if running
curl http://localhost:8000/health

# 4. Visit API docs
open http://localhost:8000/docs
```

**What's included:**
- ✅ FastAPI backend (http://localhost:8000)
- ✅ MongoDB database (localhost:27017)
- ✅ Mongo Express UI (http://localhost:8081)

**Credentials for Mongo Express:**
- Username: `admin`
- Password: `admin123`

**To stop:**
```bash
docker-compose down
```

---

### Method 2: Local Setup with MongoDB Atlas (Cloud)

Best for production-like environment without local MongoDB.

```bash
# 1. Clone repository
git clone <your-repo-url>
cd hrms-lite-backend

# 2. Create virtual environment
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Get MongoDB Atlas connection string
# Go to: https://www.mongodb.com/cloud/atlas
# Create free cluster
# Get connection string

# 5. Create .env file
cp .env.example .env

# 6. Edit .env and add your MongoDB Atlas URL
# MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/

# 7. Start the server
uvicorn main:app --reload

# 8. Visit
open http://localhost:8000/docs
```

---

### Method 3: Local Setup with Local MongoDB

For complete local development.

```bash
# 1. Install MongoDB locally
# Windows: https://www.mongodb.com/try/download/community
# Mac: brew install mongodb-community
# Linux: sudo apt install mongodb

# 2. Start MongoDB service
# Windows: Start "MongoDB Server" service
# Mac: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# 3. Clone and setup
git clone <your-repo-url>
cd hrms-lite-backend

# 4. Create virtual environment
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows

# 5. Install dependencies
pip install -r requirements.txt

# 6. Create .env file (optional - defaults to localhost)
cp .env.example .env

# 7. Start the server
uvicorn main:app --reload

# 8. Visit API docs
open http://localhost:8000/docs
```

---

## 🧪 Testing Your Setup

### 1. Health Check
```bash
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "database": "connected"
}
```

### 2. Create Test Employee
```bash
curl -X POST "http://localhost:8000/api/employees" \
  -H "Content-Type: application/json" \
  -d '{
    "employee_id": "EMP001",
    "full_name": "John Doe",
    "email": "john@example.com",
    "department": "Engineering"
  }'
```

### 3. View All Employees
```bash
curl http://localhost:8000/api/employees
```

### 4. Or Use the Test Script
```bash
python test_api.py
```

---

## 🌱 Seed Sample Data

Want to test with realistic data? Run the seed script:

```bash
python seed_data.py
```

This adds:
- 5 sample employees
- 30 days of attendance records
- Realistic attendance patterns

---

## 📁 Project Structure

```
hrms-lite-backend/
├── main.py              # Main FastAPI application
├── config.py            # Configuration settings
├── requirements.txt     # Python dependencies
├── .env                 # Environment variables (create this)
├── .env.example         # Example environment file
├── seed_data.py         # Sample data generator
├── test_api.py          # API testing script
├── Dockerfile           # Docker configuration
├── docker-compose.yml   # Docker Compose setup
├── README.md            # Main documentation
├── API_DOCUMENTATION.md # API reference
└── DEPLOYMENT.md        # Deployment guide
```

---

## 🔧 Configuration

### Environment Variables

Create a `.env` file:

```env
# Required
MONGODB_URL=mongodb://localhost:27017

# Optional (with defaults)
DATABASE_NAME=hrms_lite
HOST=0.0.0.0
PORT=8000
```

### For MongoDB Atlas:
```env
MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/hrms_lite
```

---

## 📚 Available Endpoints

Once running, visit http://localhost:8000/docs for interactive API documentation.

### Key Endpoints:

**Employee Management:**
- `POST /api/employees` - Create employee
- `GET /api/employees` - List all employees
- `GET /api/employees/{id}` - Get specific employee
- `DELETE /api/employees/{id}` - Delete employee

**Attendance:**
- `POST /api/attendance` - Mark attendance
- `GET /api/attendance` - Get attendance (with filters)
- `GET /api/attendance/employee/{id}` - Employee's attendance
- `GET /api/attendance/stats/{id}` - Attendance statistics

**Dashboard:**
- `GET /api/dashboard/summary` - Overall statistics

---

## 🐛 Troubleshooting

### Port 8000 already in use
```bash
# Find and kill process
# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:8000 | xargs kill -9
```

### MongoDB connection failed
1. **Using Docker?** Make sure containers are running: `docker-compose ps`
2. **Local MongoDB?** Check if service is running
3. **MongoDB Atlas?** Verify connection string in `.env`
4. **IP Whitelist?** Add `0.0.0.0/0` in Atlas Network Access

### Module not found errors
```bash
# Reinstall dependencies
pip install --force-reinstall -r requirements.txt
```

### Database not found
```bash
# MongoDB creates database automatically on first write
# Just create an employee and it will be created
```

---

## 🚢 Ready to Deploy?

See [DEPLOYMENT.md](DEPLOYMENT.md) for comprehensive deployment guide covering:
- ✅ Render (Free tier)
- ✅ Railway (Free $5 credit)
- ✅ Fly.io
- ✅ MongoDB Atlas setup

---

## 🎯 Next Steps

1. ✅ **Run locally** - Get it working on your machine
2. ✅ **Seed data** - Add sample data with `seed_data.py`
3. ✅ **Test endpoints** - Use Swagger UI or Postman
4. ✅ **Build frontend** - Connect your React/Angular/Vue app
5. ✅ **Deploy** - Push to production (see DEPLOYMENT.md)

---

## 📖 Documentation

- **API Reference**: [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
- **Deployment Guide**: [DEPLOYMENT.md](DEPLOYMENT.md)
- **Main README**: [README.md](README.md)

---

## 💡 Tips

### Development Mode
```bash
# Auto-reload on code changes
uvicorn main:app --reload
```

### Production Mode
```bash
# Without reload
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Using Convenience Scripts

**Linux/Mac:**
```bash
chmod +x start.sh
./start.sh
```

**Windows:**
```bash
start.bat
```

### Docker Commands
```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f api

# Restart API only
docker-compose restart api

# Stop all
docker-compose down

# Stop and remove volumes (⚠️ deletes data)
docker-compose down -v
```

---

## 🤝 Need Help?

1. Check [DEPLOYMENT.md](DEPLOYMENT.md) troubleshooting section
2. Review error messages in terminal
3. Check MongoDB connection
4. Verify all environment variables
5. Test with cURL or Swagger UI

---

## ✅ Verification Checklist

Before moving forward, verify:

- [ ] Server starts without errors
- [ ] `/health` endpoint returns healthy status
- [ ] Can create an employee
- [ ] Can retrieve employees
- [ ] Can mark attendance
- [ ] Swagger UI is accessible
- [ ] Database is connected

---

**You're all set! Happy coding! 🎉**

For detailed API documentation, see [API_DOCUMENTATION.md](API_DOCUMENTATION.md)
