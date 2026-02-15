# HRMS Lite Backend - Deployment Guide

This guide covers deploying the HRMS Lite FastAPI backend to various cloud platforms.

## Prerequisites

Before deploying, ensure you have:
- ✅ GitHub account with your code pushed
- ✅ MongoDB Atlas account (free tier) or MongoDB instance
- ✅ Tested the application locally

---

## MongoDB Atlas Setup (Free Forever)

### Step 1: Create MongoDB Atlas Account
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Sign up for free account
3. Choose the **FREE** shared tier (M0)

### Step 2: Create Cluster
1. After login, click **"Build a Database"**
2. Choose **"M0 FREE"** tier
3. Select your preferred cloud provider and region
4. Click **"Create"**
5. Wait for cluster creation (2-5 minutes)

### Step 3: Create Database User
1. Go to **Database Access** (left sidebar)
2. Click **"Add New Database User"**
3. Choose **"Password"** authentication
4. Set username and strong password (save these!)
5. Set privileges to **"Read and write to any database"**
6. Click **"Add User"**

### Step 4: Whitelist IP Addresses
1. Go to **Network Access** (left sidebar)
2. Click **"Add IP Address"**
3. Click **"Allow Access from Anywhere"** (for now)
4. Or add specific IPs: `0.0.0.0/0`
5. Click **"Confirm"**

⚠️ **Security Note**: For production, restrict to specific IPs only.

### Step 5: Get Connection String
1. Click **"Connect"** on your cluster
2. Choose **"Connect your application"**
3. Select **Python** and version **3.11 or later**
4. Copy the connection string:
   ```
   mongodb+srv://username:<password>@cluster.mongodb.net/
   ```
5. Replace `<password>` with your actual password
6. Add database name: `mongodb+srv://username:password@cluster.mongodb.net/hrms_lite`

---

## Option 1: Deploy to Render (Recommended)

### Why Render?
- ✅ Free tier available
- ✅ Easy GitHub integration
- ✅ Automatic deployments
- ✅ Built-in SSL
- ✅ No credit card required

### Deployment Steps

1. **Sign Up/Login to Render**
   - Go to [render.com](https://render.com)
   - Sign up with GitHub

2. **Create New Web Service**
   - Click **"New +"** → **"Web Service"**
   - Connect your GitHub repository
   - Select your HRMS Lite backend repo

3. **Configure Service**
   ```
   Name: hrms-lite-api
   Region: Choose nearest to you
   Branch: main
   Root Directory: (leave blank if backend is in root)
   Runtime: Python 3
   Build Command: pip install -r requirements.txt
   Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT
   ```

4. **Add Environment Variables**
   Click **"Advanced"** → **"Add Environment Variable"**
   
   Add these variables:
   ```
   MONGODB_URL = mongodb+srv://username:password@cluster.mongodb.net/hrms_lite
   DATABASE_NAME = hrms_lite
   ```

5. **Choose Plan**
   - Select **"Free"** plan
   - Click **"Create Web Service"**

6. **Wait for Deployment**
   - Render will build and deploy (5-10 minutes)
   - Watch the logs for any errors
   - Once deployed, you'll get a URL like: `https://hrms-lite-api.onrender.com`

7. **Test Your API**
   - Visit: `https://your-app.onrender.com/docs`
   - Test endpoints in Swagger UI

### ⚠️ Render Free Tier Notes
- Service spins down after 15 minutes of inactivity
- First request after spin-down takes 30-60 seconds
- 750 hours/month free (enough for 1 service 24/7)

---

## Option 2: Deploy to Railway

### Why Railway?
- ✅ $5 free credit (no credit card)
- ✅ Always-on (no spin-down)
- ✅ Faster cold starts
- ✅ Simple deployment

### Deployment Steps

1. **Sign Up/Login**
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub

2. **Create New Project**
   - Click **"New Project"**
   - Choose **"Deploy from GitHub repo"**
   - Select your repository
   - Railway auto-detects Python app

3. **Add Environment Variables**
   - Click on your service
   - Go to **"Variables"** tab
   - Add:
   ```
   MONGODB_URL = mongodb+srv://username:password@cluster.mongodb.net/hrms_lite
   DATABASE_NAME = hrms_lite
   ```

4. **Configure Settings**
   - Go to **"Settings"** tab
   - Set start command (if not auto-detected):
   ```
   uvicorn main:app --host 0.0.0.0 --port $PORT
   ```

5. **Generate Domain**
   - Go to **"Settings"** → **"Networking"**
   - Click **"Generate Domain"**
   - You'll get: `https://your-app.up.railway.app`

6. **Deploy**
   - Railway deploys automatically
   - Check logs for any issues
   - Test at: `https://your-app.up.railway.app/docs`

### Railway Free Tier
- $5 free credit each month
- Credit resets monthly
- About 500 hours runtime
- Then $0.000463/GB-hour

---

## Option 3: Deploy to Fly.io

### Steps
1. Install Fly CLI: [fly.io/docs/hands-on/install-flyctl/](https://fly.io/docs/hands-on/install-flyctl/)
2. Login: `fly auth login`
3. Initialize app: `fly launch`
4. Set secrets: `fly secrets set MONGODB_URL="your-connection-string"`
5. Deploy: `fly deploy`

---

## Option 4: Deploy to Heroku

⚠️ **Note**: Heroku removed free tier in November 2022. Requires paid plan ($5-7/month).

### Steps (if you have paid plan)
1. Install Heroku CLI
2. Login: `heroku login`
3. Create app: `heroku create hrms-lite-api`
4. Set config: `heroku config:set MONGODB_URL="your-connection-string"`
5. Deploy: `git push heroku main`

---

## Post-Deployment Checklist

After deployment, verify:

### 1. API Health
```bash
curl https://your-api-url.com/health
```
Should return: `{"status": "healthy", "database": "connected"}`

### 2. API Documentation
Visit: `https://your-api-url.com/docs`
- Should see Swagger UI
- Test some endpoints

### 3. Database Connection
- Test creating an employee
- Test marking attendance
- Check MongoDB Atlas to see data

### 4. CORS Settings
Update `main.py` CORS to allow your frontend:
```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://your-frontend-url.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### 5. Environment Variables
Double-check all required variables are set:
- ✅ MONGODB_URL
- ✅ DATABASE_NAME (optional, defaults to hrms_lite)

---

## Common Issues & Solutions

### Issue 1: Database Connection Failed
**Error**: `Database connection failed`

**Solutions**:
1. Check MongoDB Atlas cluster is running
2. Verify connection string is correct
3. Ensure IP whitelist includes `0.0.0.0/0`
4. Check username/password in connection string
5. Test connection string locally first

### Issue 2: Module Not Found
**Error**: `ModuleNotFoundError: No module named 'fastapi'`

**Solution**: 
Ensure `requirements.txt` is in root directory and correct

### Issue 3: Port Issues
**Error**: `Address already in use`

**Solution**:
For deployment platforms, use `$PORT` environment variable:
```python
uvicorn main:app --host 0.0.0.0 --port $PORT
```

### Issue 4: CORS Errors
**Error**: Frontend can't connect due to CORS

**Solution**:
1. Check CORS middleware is configured
2. Add your frontend URL to allowed origins
3. Ensure backend URL is correct in frontend

### Issue 5: Slow Response (Render)
**Issue**: First request takes 30-60 seconds

**Reason**: Free tier spins down after inactivity

**Solutions**:
1. Keep-alive ping service
2. Upgrade to paid tier ($7/month)
3. Use Railway instead (no spin-down)

---

## Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| MONGODB_URL | Yes | - | MongoDB connection string |
| DATABASE_NAME | No | hrms_lite | Database name |
| PORT | No | 8000 | Server port (set by platform) |

---

## Testing Deployed API

### Using cURL
```bash
# Health check
curl https://your-api-url.com/health

# Create employee
curl -X POST "https://your-api-url.com/api/employees" \
  -H "Content-Type: application/json" \
  -d '{
    "employee_id": "EMP001",
    "full_name": "John Doe",
    "email": "john@example.com",
    "department": "Engineering"
  }'

# Get all employees
curl https://your-api-url.com/api/employees
```

### Using Swagger UI
Visit: `https://your-api-url.com/docs`
- Interactive API testing
- Try each endpoint
- See request/response examples

---

## Monitoring & Logs

### Render
- **Logs**: Click on service → **"Logs"** tab
- **Metrics**: View CPU, memory usage
- **Events**: Deployment history

### Railway
- **Logs**: Click on service → **"Deployments"** → View logs
- **Metrics**: CPU, memory, network usage
- **Build logs**: Check for deployment errors

---

## Security Best Practices

### 1. Environment Variables
- ❌ Never commit `.env` to Git
- ✅ Use platform's environment variable settings
- ✅ Keep `.env.example` for reference

### 2. CORS Configuration
- ❌ Don't use `allow_origins=["*"]` in production
- ✅ Specify exact frontend URLs
- ✅ Update after frontend deployment

### 3. MongoDB Atlas
- ✅ Use strong passwords
- ✅ Enable IP whitelisting
- ✅ Regularly rotate credentials
- ✅ Use separate database users for dev/prod

### 4. API Keys (if added later)
- ✅ Store in environment variables
- ✅ Rotate regularly
- ✅ Never expose in logs

---

## Updating Deployed Application

### Method 1: Automatic (GitHub)
1. Push changes to GitHub
2. Platform detects and auto-deploys
3. Check deployment logs

### Method 2: Manual (if needed)
**Render**: Click **"Manual Deploy"** → **"Deploy latest commit"**
**Railway**: Redeploy from deployments tab

---

## Cost Estimates (Monthly)

| Platform | Free Tier | Paid (Always-On) |
|----------|-----------|------------------|
| Render | 750 hrs (1 service) | $7/month |
| Railway | $5 credit | ~$5-10/month |
| Fly.io | Limited free | ~$5-8/month |
| Heroku | None | $7/month |

**MongoDB Atlas**: Always FREE for M0 tier (512MB)

---

## Support & Resources

### Documentation
- [FastAPI Docs](https://fastapi.tiangolo.com/)
- [MongoDB Motor](https://motor.readthedocs.io/)
- [Render Docs](https://render.com/docs)
- [Railway Docs](https://docs.railway.app/)

### Your Backend API URLs
- **API Base**: `https://your-app.platform.com`
- **API Docs**: `https://your-app.platform.com/docs`
- **Health Check**: `https://your-app.platform.com/health`

---

## Next Steps

1. ✅ Deploy backend to chosen platform
2. ✅ Test all endpoints
3. ✅ Note down API URL
4. ✅ Update frontend to use deployed API
5. ✅ Deploy frontend (Vercel/Netlify)
6. ✅ Update CORS settings with frontend URL
7. ✅ Final end-to-end testing

---

**Need Help?**
- Check platform-specific logs
- Test MongoDB connection separately
- Verify environment variables
- Review this guide's troubleshooting section

Good luck with your deployment! 🚀
