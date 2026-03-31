# PrepTrack Setup Guide

## 🚀 Quick Start Instructions

### Prerequisites
- Node.js (v14 or higher) installed
- MongoDB installed and running locally OR MongoDB Atlas account
- Git installed

---

## 📋 Step-by-Step Setup

### 1. Clone and Navigate to Project
```bash
# Navigate to your projects directory
cd d:\pp

# Verify the structure
ls
# You should see: backend/ frontend/ README.md
```

### 2. Backend Setup
```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create environment file
copy .env.example .env

# IMPORTANT: Edit .env file with your details
notepad .env
```

**Edit the .env file with these values:**
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/preptrack
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_12345
JWT_EXPIRE=7d
NODE_ENV=development

# Email (optional - leave as is for now)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

FRONTEND_URL=http://localhost:3000
```

### 3. Frontend Setup
```bash
# Navigate to frontend folder (from backend folder)
cd ../frontend

# Install dependencies
npm install
```

### 4. Start MongoDB (if using local)
```bash
# Open new terminal and start MongoDB
mongod

# OR if MongoDB is installed as service
net start MongoDB
```

### 5. Start the Applications

**Open Terminal 1 - Backend Server:**
```bash
# Navigate to backend folder
cd d:\pp\backend

# Start the server
npm run dev

# You should see: "Server running on port 5000"
# And: "MongoDB Connected: localhost:27017"
```

**Open Terminal 2 - Frontend Client:**
```bash
# Navigate to frontend folder
cd d:\pp\frontend

# Start the React app
npm start

# This will open http://localhost:3000 in your browser
```

---

## 🎯 Testing the Application

### 1. Create Account
- Go to http://localhost:3000
- Click "Sign Up"
- Fill in your details
- Verify account creation

### 2. Login and Explore
- Login with your new account
- Check out the dashboard
- Try adding problems, goals, interviews

### 3. Test Features
- **Add Problems**: Go to Problems page, click "Add Problem"
- **Set Goals**: Go to Goals page, create daily/weekly goals
- **Schedule Interviews**: Go to Interviews page, add mock interviews
- **View Analytics**: Check the Analytics page for progress charts

---

## 🔧 Common Issues & Solutions

### Issue 1: MongoDB Connection Failed
**Solution:**
```bash
# Check if MongoDB is running
mongosh --eval "db.adminCommand('ismaster')"

# If not running, start MongoDB:
mongod
```

### Issue 2: Port Already in Use
**Solution:**
```bash
# Check what's using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual process ID)
taskkill /PID <PID> /F
```

### Issue 3: Frontend Not Loading
**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rmdir /s node_modules
npm install
```

### Issue 4: CORS Errors
**Solution:**
- Make sure backend is running on port 5000
- Check FRONTEND_URL in backend .env file
- Both should be http://localhost:3000

---

## 📱 Access Points

Once both servers are running:

- **Frontend Application**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

---

## 🎯 Next Steps

1. **Explore Features**: Try all the modules and features
2. **Add Sample Data**: Create problems, goals, interviews
3. **Check Analytics**: View your progress charts
4. **Customize Profile**: Update your personal information

---

## 🆘 Need Help?

If you encounter any issues:

1. **Check Terminal Logs**: Look for error messages in both terminals
2. **Verify MongoDB**: Ensure MongoDB is running and accessible
3. **Check Environment**: Verify .env file has correct values
4. **Restart Services**: Stop and restart both backend and frontend

---

## 🎉 Success Indicators

You'll know everything is working when you see:

✅ Backend terminal shows: "Server running on port 5000"  
✅ Backend terminal shows: "MongoDB Connected"  
✅ Frontend opens at http://localhost:3000  
✅ You can signup and login successfully  
✅ Dashboard loads with your user data  

Happy coding and good luck with your placement preparation! 🚀
