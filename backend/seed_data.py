"""
Seed script to populate SQLite database with sample data for testing
Run this script to add test employees and attendance records
"""

import sqlite3
from datetime import date as date_type, timedelta
from pathlib import Path

DB_PATH = Path("hrms.db")


def seed_database():
    """Populate database with sample data"""
    
    conn = sqlite3.connect(str(DB_PATH))
    cursor = conn.cursor()
    
    print("🌱 Seeding database with sample data...")
    print("=" * 60)
    
    # Sample employees
    employees = [
        ("EMP001", "John Doe", "john.doe@company.com", "Engineering"),
        ("EMP002", "Jane Smith", "jane.smith@company.com", "Human Resources"),
        ("EMP003", "Mike Johnson", "mike.johnson@company.com", "Engineering"),
        ("EMP004", "Sarah Williams", "sarah.williams@company.com", "Marketing"),
        ("EMP005", "David Brown", "david.brown@company.com", "Sales"),
    ]
    
    # Clear existing data (optional)
    print("Clearing existing data...")
    cursor.execute("DELETE FROM attendance")
    cursor.execute("DELETE FROM employees")
    conn.commit()
    print("✓ Cleared existing data")
    
    # Insert employees
    print("\nAdding employees...")
    cursor.executemany("""
        INSERT INTO employees (employee_id, full_name, email, department)
        VALUES (?, ?, ?, ?)
    """, employees)
    conn.commit()
    print(f"✓ Added {len(employees)} employees")
    
    # Generate attendance records for the last 30 days
    print("\nGenerating attendance records...")
    attendance_records = []
    
    # Get date range (last 30 days)
    end_date = date_type.today()
    start_date = end_date - timedelta(days=29)
    
    for employee_id, _, _, _ in employees:
        current_date = start_date
        
        while current_date <= end_date:
            # Skip weekends (assuming 5-day work week)
            if current_date.weekday() < 5:  # Monday = 0, Friday = 4
                # Simulate 90% attendance rate
                import random
                status = "Present" if random.random() < 0.9 else "Absent"
                
                attendance_records.append((employee_id, current_date, status))
            
            current_date += timedelta(days=1)
    
    # Insert attendance records
    if attendance_records:
        cursor.executemany("""
            INSERT INTO attendance (employee_id, date, status)
            VALUES (?, ?, ?)
        """, attendance_records)
        conn.commit()
        print(f"✓ Added {len(attendance_records)} attendance records")
    
    # Print summary
    print("\n" + "=" * 60)
    print("Summary:")
    print("=" * 60)
    print(f"Total Employees: {len(employees)}")
    print(f"Total Attendance Records: {len(attendance_records)}")
    print(f"Date Range: {start_date} to {end_date}")
    print("\nEmployee Details:")
    for emp_id, name, _, dept in employees:
        print(f"  - {emp_id}: {name} ({dept})")
    
    print("\n✅ Database seeding completed successfully!")
    print("\nYou can now:")
    print("1. Start the API: uvicorn main:app --reload")
    print("2. Visit: http://localhost:8000/docs")
    print("3. Try the endpoints with the sample data")
    
    # Close connection
    conn.close()


if __name__ == "__main__":
    seed_database()