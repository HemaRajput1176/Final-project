# Frontend-Backend Connection Guide

## ✅ What's Been Connected

All frontend components are now connected to your backend API:

### 1. **API Layer** (`src/lib/api.ts`)
   - Axios instance with automatic JWT token injection
   - Auth API (register, login, logout)
   - Missiles API (getAll, create)
   - Telemetry API (getAll, getById, create)
   - Radar API (getAll, create)
   - System API (health, stats)

### 2. **Authentication** (`src/contexts/AuthContext.tsx`)
   - JWT token management
   - Auto-login on page load (test@example.com)
   - Protected routes support

### 3. **Real-time Updates** (`src/hooks/useSocket.ts`)
   - Socket.IO client for live telemetry updates
   - Connects to backend Socket.IO server

### 4. **Connected Components**

#### **MissileViewer3D**
   - ✅ Loads missiles from backend
   - ✅ Creates new missile on launch
   - ✅ Shows active missile count

#### **TelemetryPanel**
   - ✅ Loads telemetry data from backend
   - ✅ Receives real-time updates via Socket.IO
   - ✅ Creates telemetry entries when launched

#### **RadarDisplay**
   - ✅ Loads radar objects from backend
   - ✅ Converts MongoDB positions to radar coordinates
   - ✅ Auto-refreshes every 5 seconds

#### **StatusPanel**
   - ✅ Checks system health from backend
   - ✅ Shows MongoDB connection status
   - ✅ Auto-refreshes every 10 seconds

#### **MissionControl**
   - ✅ Loads missiles list
   - ✅ Updates mission log with API events

## 🚀 How to Use

### 1. **Start Backend**
```bash
cd backend
npm run dev
```

### 2. **Start Frontend**
```bash
npm run dev
```

### 3. **Auto-Login**
The frontend automatically logs in with:
- Email: `test@example.com`
- Password: `testpassword123`

If the user doesn't exist, it will register automatically.

### 4. **Environment Variables** (Optional)
Create `.env` in the root directory:
```
VITE_API_URL=http://localhost:4000/api
VITE_SOCKET_URL=http://localhost:4000
```

If not set, defaults to `http://localhost:4000`

## 📡 API Endpoints Used

### Protected Endpoints (Require JWT):
- `GET /api/missiles` - Get all missiles
- `POST /api/missiles` - Create missile
- `GET /api/telemetry` - Get all telemetry
- `POST /api/telemetry` - Create telemetry
- `GET /api/radar` - Get all radar objects
- `POST /api/radar` - Create radar object
- `GET /api/system/stats` - Get system stats

### Public Endpoints:
- `GET /api/system/health` - Health check
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user

## 🔄 Real-time Updates

Socket.IO events:
- `update-telemetry` - Real-time telemetry data updates

## 🎯 Testing

1. Open browser console to see API calls
2. Check Network tab for API requests
3. Verify data in MongoDB Compass
4. Watch Socket.IO connection in console

## 🐛 Troubleshooting

### "401 Unauthorized" errors
- Check if token is stored: `localStorage.getItem('token')`
- Verify backend is running on port 4000
- Check if user exists in MongoDB

### Socket.IO not connecting
- Verify backend Socket.IO is running
- Check browser console for connection errors
- Ensure CORS is enabled on backend

### Data not showing
- Check browser console for errors
- Verify MongoDB connection in backend logs
- Ensure you're authenticated (check Network tab for Authorization header)

## 📝 Next Steps

1. Add error handling UI (toast notifications)
2. Add loading states for API calls
3. Add retry logic for failed requests
4. Add user login/logout UI
5. Add data refresh buttons
