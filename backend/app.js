
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const studentRoutes = require("./routes/studentRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const examinationRoutes = require("./routes/examinationRoutes");
const goalRoutes = require("./routes/goalRoutes");
const reportRoutes = require("./routes/reportRoutes");

const { authenticate } = require("./middleware/authMiddleware");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173"
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Student Performance Management API is running"
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    status: "success",
    message: "Backend API is healthy"
  });
});

// Public authentication endpoint
app.use("/api/auth", authRoutes);

// All application data endpoints require a valid token
app.use("/api/students", authenticate, studentRoutes);
app.use("/api/attendance", authenticate, attendanceRoutes);
app.use("/api/assignments", authenticate, assignmentRoutes);
app.use("/api/examinations", authenticate, examinationRoutes);
app.use("/api/goals", authenticate, goalRoutes);
app.use("/api/reports", authenticate, reportRoutes);

module.exports = app;
