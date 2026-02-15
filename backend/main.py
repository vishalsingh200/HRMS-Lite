from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field, field_validator
from typing import Optional, List
from datetime import date as date_type
import sqlite3
from contextlib import contextmanager
import os
from pathlib import Path

# Database setup
DB_PATH = Path("hrms.db")

def get_db_connection():
    """Create a database connection"""
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row  # This enables column access by name
    return conn

@contextmanager
def get_db():
    """Context manager for database connections"""
    conn = get_db_connection()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

def init_db():
    """Initialize database tables on startup"""
    print("=" * 60)
    print("🗄️  Initializing SQLite Database...")
    print("=" * 60)
    
    try:
        with get_db() as conn:
            cursor = conn.cursor()
            
            # Enable foreign key constraints
            cursor.execute("PRAGMA foreign_keys = ON")
            
            # Create employees table
            print("📋 Creating employees table...")
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS employees (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    employee_id TEXT UNIQUE NOT NULL,
                    full_name TEXT NOT NULL,
                    email TEXT UNIQUE NOT NULL,
                    department TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            
            # Create attendance table
            print("📋 Creating attendance table...")
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS attendance (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    employee_id TEXT NOT NULL,
                    date DATE NOT NULL,
                    status TEXT NOT NULL CHECK(status IN ('Present', 'Absent')),
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(employee_id, date),
                    FOREIGN KEY (employee_id) REFERENCES employees(employee_id) ON DELETE CASCADE
                )
            """)
            
            # Create indexes for better performance
            print("📊 Creating indexes...")
            cursor.execute("""
                CREATE INDEX IF NOT EXISTS idx_attendance_employee 
                ON attendance(employee_id)
            """)
            
            cursor.execute("""
                CREATE INDEX IF NOT EXISTS idx_attendance_date 
                ON attendance(date)
            """)
            
            # Check if tables exist and have data
            cursor.execute("SELECT COUNT(*) as count FROM employees")
            emp_count = cursor.fetchone()['count']
            
            cursor.execute("SELECT COUNT(*) as count FROM attendance")
            att_count = cursor.fetchone()['count']
            
            print("=" * 60)
            print("✅ Database initialized successfully!")
            print(f"📊 Current data: {emp_count} employees, {att_count} attendance records")
            print(f"💾 Database file: {DB_PATH.absolute()}")
            print("=" * 60)
            
    except Exception as e:
        print("=" * 60)
        print(f"❌ Error initializing database: {str(e)}")
        print("=" * 60)
        raise

# Initialize database on startup
init_db()

# FastAPI app initialization
app = FastAPI(
    title="HRMS Lite API",
    description="Human Resource Management System - Lightweight Version with SQLite",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Pydantic Models
class EmployeeBase(BaseModel):
    employee_id: str = Field(..., min_length=1, description="Unique employee identifier")
    full_name: str = Field(..., min_length=1, max_length=100, description="Employee full name")
    email: EmailStr = Field(..., description="Employee email address")
    department: str = Field(..., min_length=1, max_length=100, description="Department name")

    @field_validator('employee_id')
    @classmethod
    def validate_employee_id(cls, v):
        if not v.strip():
            raise ValueError('Employee ID cannot be empty')
        return v.strip().upper()

    @field_validator('full_name', 'department')
    @classmethod
    def validate_not_empty(cls, v):
        if not v.strip():
            raise ValueError('Field cannot be empty')
        return v.strip()


class EmployeeCreate(EmployeeBase):
    pass


class EmployeeResponse(EmployeeBase):
    id: int

    class Config:
        from_attributes = True


class AttendanceBase(BaseModel):
    employee_id: str = Field(..., description="Employee ID")
    attendance_date: date_type = Field(..., description="Attendance date", alias="date")
    status: str = Field(..., description="Attendance status")

    @field_validator('status')
    @classmethod
    def validate_status(cls, v):
        allowed_statuses = ['Present', 'Absent']
        if v not in allowed_statuses:
            raise ValueError(f'Status must be one of: {", ".join(allowed_statuses)}')
        return v
    
    class Config:
        populate_by_name = True


class AttendanceCreate(AttendanceBase):
    pass


class AttendanceResponse(AttendanceBase):
    id: int
    employee_name: Optional[str] = None

    class Config:
        populate_by_name = True
        from_attributes = True


# Helper functions
def dict_from_row(row):
    """Convert sqlite3.Row to dictionary"""
    return dict(row) if row else None


# API Routes

@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "message": "HRMS Lite API",
        "version": "1.0.0",
        "database": "SQLite",
        "status": "running",
        "endpoints": {
            "employees": "/api/employees",
            "attendance": "/api/attendance",
            "docs": "/docs"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    try:
        with get_db() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT 1")
            cursor.fetchone()
        return {"status": "healthy", "database": "connected"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Database connection failed: {str(e)}"
        )


# Employee Endpoints

@app.post(
    "/api/employees",
    response_model=EmployeeResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new employee"
)
async def create_employee(employee: EmployeeCreate):
    """
    Create a new employee with the following information:
    - **employee_id**: Unique identifier for the employee
    - **full_name**: Full name of the employee
    - **email**: Valid email address
    - **department**: Department name
    """
    with get_db() as conn:
        cursor = conn.cursor()
        
        # Check if employee ID already exists
        cursor.execute("SELECT id FROM employees WHERE employee_id = ?", (employee.employee_id,))
        if cursor.fetchone():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Employee with ID '{employee.employee_id}' already exists"
            )
        
        # Check if email already exists
        cursor.execute("SELECT id FROM employees WHERE email = ?", (employee.email,))
        if cursor.fetchone():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Employee with email '{employee.email}' already exists"
            )
        
        # Insert employee
        cursor.execute("""
            INSERT INTO employees (employee_id, full_name, email, department)
            VALUES (?, ?, ?, ?)
        """, (employee.employee_id, employee.full_name, employee.email, employee.department))
        
        employee_id = cursor.lastrowid
        
        # Retrieve created employee
        cursor.execute("SELECT * FROM employees WHERE id = ?", (employee_id,))
        row = cursor.fetchone()
        
        return dict_from_row(row)


@app.get(
    "/api/employees",
    response_model=List[EmployeeResponse],
    summary="Get all employees"
)
async def get_employees():
    """
    Retrieve a list of all employees in the system.
    """
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM employees ORDER BY created_at DESC")
        rows = cursor.fetchall()
        
        return [dict_from_row(row) for row in rows]


@app.get(
    "/api/employees/{employee_id}",
    response_model=EmployeeResponse,
    summary="Get employee by ID"
)
async def get_employee(employee_id: str):
    """
    Retrieve a specific employee by their employee ID.
    """
    with get_db() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM employees WHERE employee_id = ?", (employee_id.upper(),))
        row = cursor.fetchone()
        
        if not row:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Employee with ID '{employee_id}' not found"
            )
        
        return dict_from_row(row)


@app.delete(
    "/api/employees/{employee_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete an employee"
)
async def delete_employee(employee_id: str):
    """
    Delete an employee by their employee ID.
    Also deletes all associated attendance records.
    """
    with get_db() as conn:
        cursor = conn.cursor()
        
        # Check if employee exists
        cursor.execute("SELECT * FROM employees WHERE employee_id = ?", (employee_id.upper(),))
        if not cursor.fetchone():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Employee with ID '{employee_id}' not found"
            )
        
        # Delete associated attendance records
        cursor.execute("DELETE FROM attendance WHERE employee_id = ?", (employee_id.upper(),))
        attendance_deleted = cursor.rowcount
        
        # Delete employee
        cursor.execute("DELETE FROM employees WHERE employee_id = ?", (employee_id.upper(),))
        
        return {
            "message": "Employee deleted successfully",
            "employee_id": employee_id.upper(),
            "attendance_records_deleted": attendance_deleted
        }


# Attendance Endpoints

@app.post(
    "/api/attendance",
    response_model=AttendanceResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Mark attendance for an employee"
)
async def mark_attendance(attendance: AttendanceCreate):
    """
    Mark attendance for an employee:
    - **employee_id**: Employee identifier
    - **date**: Date of attendance (YYYY-MM-DD)
    - **status**: Either 'Present' or 'Absent'
    """
    with get_db() as conn:
        cursor = conn.cursor()
        
        # Verify employee exists
        cursor.execute("SELECT full_name FROM employees WHERE employee_id = ?", 
                      (attendance.employee_id.upper(),))
        employee = cursor.fetchone()
        
        if not employee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Employee with ID '{attendance.employee_id}' not found"
            )
        
        # Check if attendance already marked for this date
        cursor.execute("""
            SELECT id FROM attendance 
            WHERE employee_id = ? AND date = ?
        """, (attendance.employee_id.upper(), attendance.attendance_date))
        
        if cursor.fetchone():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Attendance already marked for employee '{attendance.employee_id}' on {attendance.attendance_date}"
            )
        
        # Insert attendance record
        cursor.execute("""
            INSERT INTO attendance (employee_id, date, status)
            VALUES (?, ?, ?)
        """, (attendance.employee_id.upper(), attendance.attendance_date, attendance.status))
        
        attendance_id = cursor.lastrowid
        
        # Retrieve created attendance
        cursor.execute("SELECT * FROM attendance WHERE id = ?", (attendance_id,))
        row = cursor.fetchone()
        result = dict_from_row(row)
        result['employee_name'] = employee['full_name']
        
        return result


@app.get(
    "/api/attendance",
    response_model=List[AttendanceResponse],
    summary="Get all attendance records"
)
async def get_attendance(
    employee_id: Optional[str] = None,
    date_from: Optional[date_type] = None,
    date_to: Optional[date_type] = None
):
    """
    Retrieve attendance records with optional filters:
    - **employee_id**: Filter by specific employee
    - **date_from**: Filter records from this date onwards
    - **date_to**: Filter records up to this date
    """
    with get_db() as conn:
        cursor = conn.cursor()
        
        query = """
            SELECT a.*, e.full_name as employee_name
            FROM attendance a
            JOIN employees e ON a.employee_id = e.employee_id
            WHERE 1=1
        """
        params = []
        
        if employee_id:
            query += " AND a.employee_id = ?"
            params.append(employee_id.upper())
        
        if date_from:
            query += " AND a.date >= ?"
            params.append(date_from)
        
        if date_to:
            query += " AND a.date <= ?"
            params.append(date_to)
        
        query += " ORDER BY a.date DESC"
        
        cursor.execute(query, params)
        rows = cursor.fetchall()
        
        return [dict_from_row(row) for row in rows]


@app.get(
    "/api/attendance/employee/{employee_id}",
    response_model=List[AttendanceResponse],
    summary="Get attendance records for a specific employee"
)
async def get_employee_attendance(employee_id: str):
    """
    Retrieve all attendance records for a specific employee.
    """
    with get_db() as conn:
        cursor = conn.cursor()
        
        # Verify employee exists
        cursor.execute("SELECT full_name FROM employees WHERE employee_id = ?", 
                      (employee_id.upper(),))
        employee = cursor.fetchone()
        
        if not employee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Employee with ID '{employee_id}' not found"
            )
        
        # Get attendance records
        cursor.execute("""
            SELECT * FROM attendance 
            WHERE employee_id = ? 
            ORDER BY date DESC
        """, (employee_id.upper(),))
        rows = cursor.fetchall()
        
        results = []
        for row in rows:
            result = dict_from_row(row)
            result['employee_name'] = employee['full_name']
            results.append(result)
        
        return results


@app.get(
    "/api/attendance/stats/{employee_id}",
    summary="Get attendance statistics for an employee"
)
async def get_attendance_stats(employee_id: str):
    """
    Get attendance statistics for a specific employee:
    - Total days marked
    - Total present days
    - Total absent days
    - Attendance percentage
    """
    with get_db() as conn:
        cursor = conn.cursor()
        
        # Verify employee exists
        cursor.execute("SELECT full_name FROM employees WHERE employee_id = ?", 
                      (employee_id.upper(),))
        employee = cursor.fetchone()
        
        if not employee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Employee with ID '{employee_id}' not found"
            )
        
        # Get statistics
        cursor.execute("""
            SELECT 
                COUNT(*) as total_days,
                SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as present_days,
                SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) as absent_days
            FROM attendance
            WHERE employee_id = ?
        """, (employee_id.upper(),))
        
        stats = cursor.fetchone()
        total_days = stats['total_days']
        present_days = stats['present_days']
        absent_days = stats['absent_days']
        
        attendance_percentage = (present_days / total_days * 100) if total_days > 0 else 0
        
        return {
            "employee_id": employee_id.upper(),
            "employee_name": employee['full_name'],
            "total_days": total_days,
            "present_days": present_days,
            "absent_days": absent_days,
            "attendance_percentage": round(attendance_percentage, 2)
        }


@app.get(
    "/api/dashboard/summary",
    summary="Get dashboard summary"
)
async def get_dashboard_summary():
    """
    Get overall system statistics for dashboard:
    - Total employees
    - Total attendance records
    - Today's attendance summary
    """
    with get_db() as conn:
        cursor = conn.cursor()
        
        # Total employees
        cursor.execute("SELECT COUNT(*) as count FROM employees")
        total_employees = cursor.fetchone()['count']
        
        # Total attendance records
        cursor.execute("SELECT COUNT(*) as count FROM attendance")
        total_attendance = cursor.fetchone()['count']
        
        # Today's attendance
        today = date_type.today()
        cursor.execute("""
            SELECT 
                SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) as present,
                SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) as absent
            FROM attendance
            WHERE date = ?
        """, (today,))
        
        today_stats = cursor.fetchone()
        today_present = today_stats['present'] or 0
        today_absent = today_stats['absent'] or 0
        
        return {
            "total_employees": total_employees,
            "total_attendance_records": total_attendance,
            "today": {
                "date": today.isoformat(),
                "present": today_present,
                "absent": today_absent,
                "total_marked": today_present + today_absent
            }
        }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)