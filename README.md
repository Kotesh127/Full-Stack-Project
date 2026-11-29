# Student Performance Management System (SPMS)

A full-stack web application designed to manage, monitor and analyze student academic performance, attendance, assignments, examinations and learning goals through separate Admin and Student portals.

## 🌐 Live Demo

**Frontend:** [Student Performance Management System](https://frontend-five-taupe-65.vercel.app/login)

**Backend API:** [SPMS Backend](https://full-stack-project-1-r8bt.onrender.com/)

**API Health Check:** [Check Backend Status](https://full-stack-project-1-r8bt.onrender.com/api/health)

> Note: The backend is hosted on Render's free instance and may take some time to respond after inactivity.

## 📌 Project Overview

The Student Performance Management System (SPMS) provides a centralized platform for managing academic activities and tracking student progress.

It includes role-based authentication, an administrative dashboard, student profiles, attendance tracking, assignment management, examination schedules, performance analysis and progress reports.

## ✨ Features

### Admin Portal
- Admin authentication and dashboard.
- View and manage student records.
- Assign and manage student passwords.
- Monitor department-wide academic performance.
- Track attendance statistics.
- Create and manage assignments.
- View student assignment submissions and evaluate marks.
- Manage examination schedules.
- Create and monitor student goals.
- Generate and view student performance reports.

### Student Portal
- Secure student login.
- Personalized student dashboard.
- View academic profile and performance.
- Monitor attendance records.
- View assignments and update submission status.
- View examination schedules.
- Track personal academic goals.
- Access performance reports.

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Authentication | JWT, bcryptjs |
| API Communication | Axios |
| Charts | Chart.js / React Chart components |
| Deployment | Vercel, Render |
| Version Control | Git, GitHub |

## 🏗️ System Architecture

```text
                 Users
                   |
                   v
            React Frontend
                (Vercel)
                   |
                Axios
                   |
                   v
           Express REST API
                (Render)
                   |
             JWT Authentication
                   |
                   v
             MongoDB Atlas
                   |
       Student Academic Records
       Attendance and Performance
       Assignments and Examinations
       Goals and Reports
```

## 📂 Project Structure

```text
FSWD_project/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── data/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── app.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── ver
