# HRMS Lite - Backend API

A lightweight Human Resource Management System backend built with FastAPI and MongoDB.

## 🚀 Features

- **Employee Management**
  - Create new employees
  - View all employees
  - Get employee by ID
  - Delete employees
  - Validation for duplicate employee IDs and emails

- **Attendance Management**
  - Mark daily attendance (Present/Absent)
  - View attendance records with filtering
  - Get attendance by employee
  - Attendance statistics (total days, present days, percentage)
  - Prevent duplicate attendance entries

- **Dashboard**
  - Summary statistics
  - Today's attendance overview
  - Total employees and attendance counts

## 🛠️ Tech Stack

- **Framework**: FastAPI 0.109.0
- **Database**: MongoDB (Motor async driver)
- **Validation**: Pydantic v2
- **Server**: Uvicorn
- **Python**: 3.8+

## 📋 Prerequisites

- Python 3.8 or higher
- MongoDB (local or cloud instance like MongoDB Atlas)
- pip (Python package manager)

## 🔧 Installation & Setup

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd hrms-lite-backend
```

### 2. Create a virtual environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux/Mac
python3 -m venv venv
source venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file in the root directory:

```env
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=hrms_lite
```

For MongoDB Atlas (cloud):
```env
MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/
DATABASE_NAME=hrms_lite
```

### 5. Run the application

```bash
# Development mode with auto-reload
uvicorn main:app --reload

# Production mode
uvicorn main:app --host 0.0.0.0 --port 8000
```

The API will be available at: `http://localhost:8000`

## 📚 API Documentation

Once the server is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🔌 API Endpoints

### Health & Status
- `GET /` - API information
- `GET /health` - Health check with database status

### Employee Management
- `POST /api/employees` - Create new employee
- `GET /api/employees` - Get all employees
- `GET /api/employees/{employee_id}` - Get employee by ID
- `DELETE /api/employees/{employee_id}` - Delete employee

### Attendance Management
- `POST /api/attendance` - Mark attendance
- `GET /api/attendance` - Get all attendance (with filters)
- `GET /api/attendance/employee/{employee_id}` - Get employee attendance
- `GET /api/attendance/stats/{employee_id}` - Get attendance statistics

### Dashboard
- `GET /api/dashboard/summary` - Get dashboard summary

## 📝 Example API Requests

### Create Employee
```bash
curl -X POST "http://localhost:8000/api/employees" \
  -H "Content-Type: application/json" \
  -d '{
    "employee_id": "EMP001",
    "full_name": "John Doe",
    "email": "john.doe@example.com",
    "department": "Engineering"
  }'
```

### Mark Attendance
```bash
curl -X POST "http://localhost:8000/api/attendance" \
  -H "Content-Type: application/json" \
  -d '{
    "employee_id": "EMP001",
    "date": "2024-01-15",
    "status": "Present"
  }'
```

### Get Attendance with Filters
```bash
# By employee
curl "http://localhost:8000/api/attendance?employee_id=EMP001"

# By date range
curl "http://localhost:8000/api/attendance?date_from=2024-01-01&date_to=2024-01-31"
```

## 🚢 Deployment

### Deploy to Render

1. Create a new Web Service on [Render](https://render.com)
2. Connect your GitHub repository
3. Set the following:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Add environment variables:
   - `MONGODB_URL`: Your MongoDB connection string
   - `DATABASE_NAME`: hrms_lite

### Deploy to Railway

1. Create a new project on [Railway](https://railway.app)
2. Connect your GitHub repository
3. Railway will auto-detect the Python app
4. Add environment variables:
   - `MONGODB_URL`: Your MongoDB connection string
   - `DATABASE_NAME`: hrms_lite

### MongoDB Atlas Setup (Free Tier)

1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Add database user (username/password)
4. Whitelist IP (0.0.0.0/0 for all IPs)
5. Get connection string and update `MONGODB_URL`

## 🧪 Testing

Test the API using:
- **Swagger UI**: http://localhost:8000/docs (interactive)
- **Postman**: Import endpoints manually
- **cURL**: Command line testing
- **httpie**: `http POST localhost:8000/api/employees ...`

## ✅ Validation Rules

### Employee
- Employee ID: Required, unique, converted to uppercase
- Full Name: Required, max 100 characters
- Email: Required, valid email format, unique
- Department: Required, max 100 characters

### Attendance
- Employee ID: Required, must exist in database
- Date: Required, valid date format (YYYY-MM-DD)
- Status: Required, must be either "Present" or "Absent"
- No duplicate entries for same employee on same date

## 🔒 Error Handling

The API returns appropriate HTTP status codes:
- `200 OK` - Successful GET/DELETE
- `201 Created` - Successful POST
- `400 Bad Request` - Validation error or duplicate entry
- `404 Not Found` - Resource not found
- `422 Unprocessable Entity` - Invalid data format
- `503 Service Unavailable` - Database connection error

Error responses include descriptive messages:
```json
{
  "detail": "Employee with ID 'EMP001' already exists"
}
```

## 📁 Project Structure

```
hrms-lite-backend/
├── main.py              # Main FastAPI application
├── requirements.txt     # Python dependencies
├── .env                 # Environment variables (not in git)
├── .env.example         # Example environment variables
├── .gitignore          # Git ignore rules
└── README.md           # This file
```

## 🎯 Key Features Implemented

✅ RESTful API design
✅ Async/await for database operations
✅ Input validation with Pydantic
✅ CORS enabled for frontend integration
✅ Comprehensive error handling
✅ API documentation (Swagger/ReDoc)
✅ Health check endpoint
✅ Filter and query support
✅ Attendance statistics
✅ Cascade delete (employee + attendance)
✅ Production-ready code structure

## 🤝 CORS Configuration

The API is configured to accept requests from any origin. For production, update the CORS settings in `main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend-domain.com"],  # Specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## 📊 Database Schema

### Employees Collection
```javascript
{
  "_id": ObjectId,
  "employee_id": String (unique),
  "full_name": String,
  "email": String (unique),
  "department": String
}
```

### Attendance Collection
```javascript
{
  "_id": ObjectId,
  "employee_id": String (indexed),
  "date": Date,
  "status": String ("Present" | "Absent")
}
```

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Verify MongoDB is running: `mongosh` or check MongoDB Atlas
- Check connection string in `.env`
- Ensure IP is whitelisted in MongoDB Atlas

### Port Already in Use
```bash
# Kill process on port 8000
# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:8000 | xargs kill -9
```

### Module Import Errors
```bash
# Reinstall dependencies
pip install --force-reinstall -r requirements.txt
```

## 📝 Notes & Assumptions

- Single admin user (no authentication implemented as per requirements)
- Employee IDs are automatically converted to uppercase for consistency
- Attendance can only be marked once per employee per day
- Deleting an employee cascades to delete their attendance records
- All timestamps are in UTC
- Date format is ISO 8601 (YYYY-MM-DD)

## 🔮 Future Enhancements (Out of Scope)

- Authentication & authorization
- Multiple user roles
- Leave management
- Payroll system
- Email notifications
- Advanced reporting
- Data export (PDF, Excel)
- Bulk operations

## 📞 Support

For issues or questions:
1. Check the API documentation at `/docs`
2. Review this README
3. Check MongoDB connection
4. Verify environment variables

## 📄 License

This project is for educational/assignment purposes.

---

**Built with ❤️ using FastAPI and MongoDB**
