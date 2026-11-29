
const express = require("express");
const router = express.Router();

const Assignment = require("../models/Assignment");

const {
  getAssignments,
  getAssignmentById,
  createAssignment,
  submitAssignment,
  getStudentAssignments,
  gradeAssignment
} = require("../controllers/assignmentController");

const {
  authorizeRoles
} = require("../middleware/authMiddleware");

// Admin: view all assignments and submissions
router.get(
  "/",
  authorizeRoles("admin"),
  getAssignments
);

// Admin: create assignments
router.post(
  "/",
  authorizeRoles("admin"),
  createAssignment
);

// Student: view only their own assignments
// Admin: may view assignments for any student
router.get("/student/:studentId", async (req, res, next) => {
  try {
    if (req.user.role === "admin") {
      return next();
    }

    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Access denied."
      });
    }

    if (
      req.params.studentId.toLowerCase() !==
      String(req.user.rollNumber).toLowerCase()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only view your own assignments."
      });
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to verify assignment access."
    });
  }
}, getStudentAssignments);

// Student: submit only their own assignment
router.post("/:id/submit", async (req, res, next) => {
  try {
    if (req.user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Administrators cannot submit student assignments."
      });
    }

    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Access denied."
      });
    }

    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found."
      });
    }

    const ownSubmission = assignment.submissions.find(
      (submission) =>
        submission.rollNumber?.toLowerCase() ===
        String(req.user.rollNumber).toLowerCase()
    );

    if (!ownSubmission) {
      return res.status(403).json({
        success: false,
        message: "You are not assigned this submission."
      });
    }

    // Never trust a student ID supplied by the frontend.
    req.body.studentId = req.user.id;
    req.body.rollNumber = req.user.rollNumber;

    next();
  } catch (error) {
    console.error("Assignment submission authorization error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to verify submission access."
    });
  }
}, submitAssignment);

// Admin: grade student submissions
router.patch(
  "/:id/grade",
  authorizeRoles("admin"),
  gradeAssignment
);

// Admin: view individual assignment and all submissions
router.get(
  "/:id",
  authorizeRoles("admin"),
  getAssignmentById
);

module.exports = router;
