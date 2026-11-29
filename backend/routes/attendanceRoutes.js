
const express = require("express");
const router = express.Router();

const {
  getAttendance,
  getAttendanceByStudentId
} = require("../controllers/attendanceController");

const Student = require("../models/Student");

const {
  authorizeRoles
} = require("../middleware/authMiddleware");

// Admins can view all attendance records
router.get(
  "/",
  authorizeRoles("admin"),
  getAttendance
);

// Admins can view any student's attendance.
// Students can view only their own attendance.
router.get("/:studentId", async (req, res, next) => {
  try {
    const { studentId } = req.params;

    if (req.user.role === "admin") {
      return next();
    }

    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Access denied."
      });
    }

    const student = await Student.findOne({
      $or: [
        { _id: req.user.id },
        { rollNumber: req.user.rollNumber }
      ]
    }).select("_id rollNumber");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Authenticated student not found."
      });
    }

    const requestedId = studentId.toLowerCase();

    const isOwnRecord =
      requestedId === student._id.toString().toLowerCase() ||
      requestedId === student.rollNumber.toLowerCase();

    if (!isOwnRecord) {
      return res.status(403).json({
        success: false,
        message: "You can only view your own attendance."
      });
    }

    next();
  } catch (error) {
    console.error("Attendance authorization error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to verify attendance access."
    });
  }
}, getAttendanceByStudentId);

module.exports = router;
