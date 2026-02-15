# HRMS Lite API Documentation

Complete API reference for the HRMS Lite backend system.

## Base URL

**Local Development**: `http://localhost:8000`  
**Production**: `https://your-deployment-url.com`

## Authentication

Currently, no authentication is required (as per assignment requirements).

---

## Table of Contents

1. [General Endpoints](#general-endpoints)
2. [Employee Management](#employee-management)
3. [Attendance Management](#attendance-management)
4. [Dashboard & Statistics](#dashboard--statistics)
5. [Error Responses](#error-responses)
6. [Response Codes](#response-codes)

---

## General Endpoints

### Root Endpoint

Get API information and available endpoints.

**Endpoint**: `GET /`

**Response**:
```json
{
  "message": "HRMS Lite API",
  "version": "1.0.0",
  "status": "running",
  "endpoints": {
    "employees": "/api/employees",
    "attendance": "/api/attendance",
    "docs": "/docs"
  }
}
```

---

### Health Check

Check API and database connectivity status.

**Endpoint**: `GET /health`

**Response**:
```json
{
  "status": "healthy",
  "database": "connected"
}
```

**Error Response** (503):
```json
{
  "detail": "Database connection failed: <error message>"
}
```

---

## Employee Management

### Create Employee

Create a new employee record.

**Endpoint**: `POST /api/employees`

**Request Body**:
```json
{
  "employee_id": "EMP001",
  "full_name": "John Doe",
  "email": "john.doe@example.com",
  "department": "Engineering"
}
```

**Field Validations**:
- `employee_id`: Required, will be converted to uppercase, must be unique
- `full_name`: Required, 1-100 characters
- `email`: Required, must be valid email format, must be unique
- `department`: Required, 1-100 characters

**Success Response** (201):
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "employee_id": "EMP001",
  "full_name": "John Doe",
  "email": "john.doe@example.com",
  "department": "Engineering"
}
```

**Error Responses**:

*Duplicate Employee ID* (400):
```json
{
  "detail": "Employee with ID 'EMP001' already exists"
}
```

*Duplicate Email* (400):
```json
{
  "detail": "Employee with email 'john.doe@example.com' already exists"
}
```

*Validation Error* (422):
```json
{
  "detail": [
    {
      "loc": ["body", "email"],
      "msg": "value is not a valid email address",
      "type": "value_error.email"
    }
  ]
}
```

**cURL Example**:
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

---

### Get All Employees

Retrieve a list of all employees.

**Endpoint**: `GET /api/employees`

**Success Response** (200):
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "employee_id": "EMP001",
    "full_name": "John Doe",
    "email": "john.doe@example.com",
    "department": "Engineering"
  },
  {
    "_id": "507f1f77bcf86cd799439012",
    "employee_id": "EMP002",
    "full_name": "Jane Smith",
    "email": "jane.smith@example.com",
    "department": "HR"
  }
]
```

**Empty Response** (200):
```json
[]
```

**cURL Example**:
```bash
curl -X GET "http://localhost:8000/api/employees"
```

---

### Get Employee by ID

Retrieve a specific employee by their employee ID.

**Endpoint**: `GET /api/employees/{employee_id}`

**Path Parameters**:
- `employee_id`: Employee identifier (case-insensitive)

**Success Response** (200):
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "employee_id": "EMP001",
  "full_name": "John Doe",
  "email": "john.doe@example.com",
  "department": "Engineering"
}
```

**Error Response** (404):
```json
{
  "detail": "Employee with ID 'EMP999' not found"
}
```

**cURL Example**:
```bash
curl -X GET "http://localhost:8000/api/employees/EMP001"
```

---

### Delete Employee

Delete an employee and all associated attendance records.

**Endpoint**: `DELETE /api/employees/{employee_id}`

**Path Parameters**:
- `employee_id`: Employee identifier (case-insensitive)

**Success Response** (200):
```json
{
  "message": "Employee deleted successfully",
  "employee_id": "EMP001",
  "attendance_records_deleted": 15
}
```

**Error Response** (404):
```json
{
  "detail": "Employee with ID 'EMP999' not found"
}
```

**cURL Example**:
```bash
curl -X DELETE "http://localhost:8000/api/employees/EMP001"
```

---

## Attendance Management

### Mark Attendance

Mark attendance for an employee on a specific date.

**Endpoint**: `POST /api/attendance`

**Request Body**:
```json
{
  "employee_id": "EMP001",
  "date": "2024-01-15",
  "status": "Present"
}
```

**Field Validations**:
- `employee_id`: Required, must exist in database
- `date`: Required, format: YYYY-MM-DD
- `status`: Required, must be either "Present" or "Absent"

**Success Response** (201):
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "employee_id": "EMP001",
  "date": "2024-01-15",
  "status": "Present",
  "employee_name": "John Doe"
}
```

**Error Responses**:

*Employee Not Found* (404):
```json
{
  "detail": "Employee with ID 'EMP999' not found"
}
```

*Duplicate Attendance* (400):
```json
{
  "detail": "Attendance already marked for employee 'EMP001' on 2024-01-15"
}
```

*Invalid Status* (422):
```json
{
  "detail": [
    {
      "loc": ["body", "status"],
      "msg": "Status must be one of: Present, Absent",
      "type": "value_error"
    }
  ]
}
```

**cURL Example**:
```bash
curl -X POST "http://localhost:8000/api/attendance" \
  -H "Content-Type: application/json" \
  -d '{
    "employee_id": "EMP001",
    "date": "2024-01-15",
    "status": "Present"
  }'
```

---

### Get All Attendance Records

Retrieve attendance records with optional filtering.

**Endpoint**: `GET /api/attendance`

**Query Parameters** (all optional):
- `employee_id`: Filter by specific employee
- `date_from`: Filter records from this date (YYYY-MM-DD)
- `date_to`: Filter records up to this date (YYYY-MM-DD)

**Success Response** (200):
```json
[
  {
    "_id": "507f1f77bcf86cd799439012",
    "employee_id": "EMP001",
    "date": "2024-01-15",
    "status": "Present",
    "employee_name": "John Doe"
  },
  {
    "_id": "507f1f77bcf86cd799439013",
    "employee_id": "EMP001",
    "date": "2024-01-14",
    "status": "Absent",
    "employee_name": "John Doe"
  }
]
```

**cURL Examples**:

*All attendance records*:
```bash
curl -X GET "http://localhost:8000/api/attendance"
```

*Filter by employee*:
```bash
curl -X GET "http://localhost:8000/api/attendance?employee_id=EMP001"
```

*Filter by date range*:
```bash
curl -X GET "http://localhost:8000/api/attendance?date_from=2024-01-01&date_to=2024-01-31"
```

*Combined filters*:
```bash
curl -X GET "http://localhost:8000/api/attendance?employee_id=EMP001&date_from=2024-01-01&date_to=2024-01-31"
```

---

### Get Employee Attendance

Retrieve all attendance records for a specific employee.

**Endpoint**: `GET /api/attendance/employee/{employee_id}`

**Path Parameters**:
- `employee_id`: Employee identifier (case-insensitive)

**Success Response** (200):
```json
[
  {
    "_id": "507f1f77bcf86cd799439012",
    "employee_id": "EMP001",
    "date": "2024-01-15",
    "status": "Present",
    "employee_name": "John Doe"
  },
  {
    "_id": "507f1f77bcf86cd799439013",
    "employee_id": "EMP001",
    "date": "2024-01-14",
    "status": "Present",
    "employee_name": "John Doe"
  }
]
```

**Error Response** (404):
```json
{
  "detail": "Employee with ID 'EMP999' not found"
}
```

**cURL Example**:
```bash
curl -X GET "http://localhost:8000/api/attendance/employee/EMP001"
```

---

## Dashboard & Statistics

### Get Attendance Statistics

Get detailed attendance statistics for a specific employee.

**Endpoint**: `GET /api/attendance/stats/{employee_id}`

**Path Parameters**:
- `employee_id`: Employee identifier (case-insensitive)

**Success Response** (200):
```json
{
  "employee_id": "EMP001",
  "employee_name": "John Doe",
  "total_days": 20,
  "present_days": 18,
  "absent_days": 2,
  "attendance_percentage": 90.0
}
```

**Error Response** (404):
```json
{
  "detail": "Employee with ID 'EMP999' not found"
}
```

**cURL Example**:
```bash
curl -X GET "http://localhost:8000/api/attendance/stats/EMP001"
```

---

### Get Dashboard Summary

Get overall system statistics.

**Endpoint**: `GET /api/dashboard/summary`

**Success Response** (200):
```json
{
  "total_employees": 5,
  "total_attendance_records": 100,
  "today": {
    "date": "2024-01-16",
    "present": 4,
    "absent": 1,
    "total_marked": 5
  }
}
```

**cURL Example**:
```bash
curl -X GET "http://localhost:8000/api/dashboard/summary"
```

---

## Error Responses

### Standard Error Format

All errors follow this format:

```json
{
  "detail": "Error message describing what went wrong"
}
```

### Validation Error Format (422)

```json
{
  "detail": [
    {
      "loc": ["body", "field_name"],
      "msg": "error message",
      "type": "error_type"
    }
  ]
}
```

---

## Response Codes

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | OK | Successful GET or DELETE |
| 201 | Created | Successfully created resource |
| 400 | Bad Request | Duplicate entry or business logic error |
| 404 | Not Found | Resource doesn't exist |
| 422 | Unprocessable Entity | Validation error in request data |
| 503 | Service Unavailable | Database connection error |

---

## Data Models

### Employee Model

```python
{
  "_id": "string",           # MongoDB ObjectId as string
  "employee_id": "string",   # Unique, uppercase
  "full_name": "string",     # 1-100 characters
  "email": "string",         # Valid email, unique
  "department": "string"     # 1-100 characters
}
```

### Attendance Model

```python
{
  "_id": "string",           # MongoDB ObjectId as string
  "employee_id": "string",   # Must reference existing employee
  "date": "string",          # ISO date format (YYYY-MM-DD)
  "status": "string",        # "Present" or "Absent"
  "employee_name": "string"  # Added in responses only
}
```

---

## Rate Limiting

Currently, no rate limiting is implemented. For production use, consider:
- Implementing rate limiting middleware
- Using reverse proxy (nginx) for rate limiting
- Cloud provider rate limiting features

---

## Pagination

Currently, all endpoints return complete datasets. For large datasets, consider:
- Adding `limit` and `skip` query parameters
- Implementing cursor-based pagination
- Adding total count in responses

---

## Testing with Swagger UI

Interactive API documentation is available at:
- **Local**: http://localhost:8000/docs
- **Production**: https://your-deployment-url.com/docs

Features:
- ✅ Try out each endpoint
- ✅ See request/response schemas
- ✅ Automatic validation
- ✅ Example values
- ✅ Response status codes

---

## Testing with Postman

### Import Collection

Create a new Postman collection with these requests:

1. **Create Employee**
   - Method: POST
   - URL: `{{base_url}}/api/employees`
   - Body (raw JSON):
   ```json
   {
     "employee_id": "EMP001",
     "full_name": "John Doe",
     "email": "john@example.com",
     "department": "Engineering"
   }
   ```

2. **Get All Employees**
   - Method: GET
   - URL: `{{base_url}}/api/employees`

3. **Mark Attendance**
   - Method: POST
   - URL: `{{base_url}}/api/attendance`
   - Body (raw JSON):
   ```json
   {
     "employee_id": "EMP001",
     "date": "2024-01-15",
     "status": "Present"
   }
   ```

### Environment Variables

Create environment with:
- `base_url`: `http://localhost:8000` (local)
- `base_url`: `https://your-app.com` (production)

---

## Best Practices

### For Frontend Integration

1. **Error Handling**
   ```javascript
   try {
     const response = await fetch(`${API_URL}/api/employees`);
     if (!response.ok) {
       const error = await response.json();
       console.error(error.detail);
     }
     const data = await response.json();
   } catch (error) {
     console.error('Network error:', error);
   }
   ```

2. **Loading States**
   - Show loading indicator during API calls
   - Handle slow network conditions
   - Provide user feedback

3. **Validation**
   - Validate on frontend before API call
   - Show meaningful error messages
   - Handle 422 validation errors gracefully

4. **Date Handling**
   - Always use ISO format (YYYY-MM-DD)
   - Convert to local timezone for display
   - Handle timezone differences

---

## Common Integration Patterns

### React Example

```javascript
// Create employee
const createEmployee = async (employeeData) => {
  const response = await fetch(`${API_URL}/api/employees`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(employeeData)
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail);
  }
  
  return response.json();
};

// Get employees
const getEmployees = async () => {
  const response = await fetch(`${API_URL}/api/employees`);
  return response.json();
};

// Mark attendance
const markAttendance = async (attendanceData) => {
  const response = await fetch(`${API_URL}/api/attendance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(attendanceData)
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail);
  }
  
  return response.json();
};
```

---

## Troubleshooting

### CORS Issues

If frontend can't connect:
1. Check CORS middleware in backend
2. Verify frontend URL is in allowed origins
3. Check browser console for specific CORS error

### 404 Errors

- Verify base URL is correct
- Check endpoint path matches documentation
- Ensure employee_id exists before operations

### 422 Validation Errors

- Check all required fields are provided
- Verify data types match expectations
- Validate email format
- Check date format (YYYY-MM-DD)

---

## Version History

- **v1.0.0** (2024-01-16): Initial release
  - Employee management
  - Attendance tracking
  - Dashboard statistics

---

## Support

For issues or questions:
- Check Swagger UI documentation: `/docs`
- Review error messages carefully
- Test with cURL or Postman first
- Check backend logs for detailed errors

---

**Built with FastAPI and MongoDB**
