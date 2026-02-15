# HRMS Lite - Frontend

A modern React frontend for the HRMS Lite (Human Resource Management System) application.

## 🎨 Features

- **Modern UI/UX** - Clean, professional design with smooth animations
- **Dashboard** - Overview of employees and attendance statistics
- **Employee Management** - Add, view, and delete employees
- **Attendance Tracking** - Mark and view attendance records with filtering
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- **Real-time Updates** - Live data fetching and updates
- **Toast Notifications** - User-friendly feedback for all actions

## 🛠️ Tech Stack

- **Framework**: React 18.2
- **Build Tool**: Vite 5.0
- **Routing**: React Router v6
- **Styling**: Tailwind CSS 3.4
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Notifications**: React Hot Toast
- **Date Handling**: date-fns

## 📋 Prerequisites

- Node.js 16+ and npm/yarn
- Backend API running (see backend README)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

Create a `.env` file in the frontend directory:

```bash
cp .env.example .env
```

Edit `.env` and set your backend API URL:

```env
VITE_API_URL=http://localhost:8000
```

### 3. Start Development Server

```bash
npm run dev
```

The application will open at `http://localhost:3000`

### 4. Build for Production

```bash
npm run build
```

Built files will be in the `dist` directory.

## 📁 Project Structure

```
frontend/
├── public/              # Static assets
├── src/
│   ├── components/      # React components
│   │   ├── Dashboard.jsx
│   │   ├── Employees.jsx
│   │   ├── Attendance.jsx
│   │   ├── Layout.jsx
│   │   ├── AddEmployeeModal.jsx
│   │   ├── MarkAttendanceModal.jsx
│   │   └── ConfirmDialog.jsx
│   ├── services/        # API services
│   │   └── api.js
│   ├── utils/           # Helper functions
│   │   └── helpers.js
│   ├── App.jsx          # Main app component
│   ├── main.jsx         # Entry point
│   └── index.css        # Global styles
├── index.html           # HTML template
├── vite.config.js       # Vite configuration
├── tailwind.config.js   # Tailwind configuration
├── postcss.config.js    # PostCSS configuration
├── package.json         # Dependencies
└── README.md           # This file
```

## 🎯 Available Pages

### Dashboard (`/`)
- Total employees count
- Total attendance records
- Today's present/absent count
- Attendance rate visualization
- Quick statistics

### Employees (`/employees`)
- View all employees
- Add new employees
- Delete employees
- Search functionality
- Employee cards with details

### Attendance (`/attendance`)
- Mark daily attendance
- View attendance records
- Filter by employee and date range
- Employee attendance statistics
- Present/Absent counts

## 🔌 API Integration

The frontend connects to the backend API through the `api.js` service file:

```javascript
// Change this to your deployed backend URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
```

### API Endpoints Used:

- `GET /api/employees` - Fetch all employees
- `POST /api/employees` - Create new employee
- `DELETE /api/employees/{id}` - Delete employee
- `GET /api/attendance` - Fetch attendance records
- `POST /api/attendance` - Mark attendance
- `GET /api/attendance/stats/{id}` - Get employee stats
- `GET /api/dashboard/summary` - Get dashboard data

## 🎨 Design Features

### Color Scheme
- Primary: Blue-Indigo gradient
- Success: Green
- Danger: Red
- Background: Subtle blue gradient

### Typography
- Display Font: Lexend
- Body Font: Inter
- Consistent hierarchy

### Components
- Reusable modal components
- Animated transitions
- Loading states
- Empty states
- Error handling

## 📱 Responsive Design

- **Mobile**: Full-width cards, hamburger menu
- **Tablet**: 2-column grid layouts
- **Desktop**: 3-4 column grids, sidebar navigation

## 🚢 Deployment

### Deploy to Vercel (Recommended)

1. Install Vercel CLI:
```bash
npm i -g vercel
```

2. Login and deploy:
```bash
vercel login
vercel
```

3. Set environment variable in Vercel dashboard:
```
VITE_API_URL = https://your-backend-api.com
```

### Deploy to Netlify

1. Build the project:
```bash
npm run build
```

2. Deploy the `dist` folder to Netlify

3. Set environment variables in Netlify dashboard:
```
VITE_API_URL = https://your-backend-api.com
```

### Deploy to GitHub Pages

1. Update `vite.config.js`:
```javascript
export default defineConfig({
  base: '/your-repo-name/',
  // ... rest of config
})
```

2. Build and deploy:
```bash
npm run build
npm run deploy
```

## 🔧 Configuration

### Tailwind CSS

Custom colors and utilities in `tailwind.config.js`:
- Extended color palette
- Custom animations
- Font families
- Breakpoints

### Vite

Development server configuration in `vite.config.js`:
- Port: 3000
- Proxy to backend API
- Build optimizations

## 🧪 Testing

### Manual Testing Checklist

- [ ] Dashboard loads with correct statistics
- [ ] Can add new employee
- [ ] Can delete employee
- [ ] Can mark attendance
- [ ] Search filters employees correctly
- [ ] Date filters work in attendance
- [ ] Responsive design works on mobile
- [ ] Toast notifications appear
- [ ] Error messages are clear

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Change port in vite.config.js
server: {
  port: 3001, // Use different port
}
```

### API Connection Issues

1. Check backend is running: `curl http://localhost:8000/health`
2. Verify VITE_API_URL in `.env`
3. Check CORS settings in backend
4. Open browser console for errors

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules dist
npm install
npm run build
```

### Styling Issues

```bash
# Rebuild Tailwind
npx tailwindcss -i ./src/index.css -o ./dist/output.css
```

## 📝 Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| VITE_API_URL | Yes | http://localhost:8000 | Backend API base URL |

## 🎯 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📦 Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is for educational/assignment purposes.

## 🆘 Support

For issues:
1. Check browser console for errors
2. Verify backend is running
3. Check API URL configuration
4. Review network tab in DevTools

## 🔮 Future Enhancements

- [ ] User authentication
- [ ] Role-based access control
- [ ] Export attendance reports
- [ ] Advanced analytics
- [ ] Bulk operations
- [ ] Email notifications
- [ ] Dark mode
- [ ] Calendar view for attendance

---

**Built with ❤️ using React and Tailwind CSS**

For backend documentation, see the backend README.
