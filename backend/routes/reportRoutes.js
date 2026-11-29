
const express = require("express");
const router = express.Router();

const {
  getReports,
  getReportSummary,
  getReportById
} = require("../controllers/reportController");

const {
  getStudentReport
} = require("../controllers/studentReportController");

const {
  authorizeRoles
} = require("../middleware/authMiddleware");

// Student: retrieve only their own report
router.get(
  "/student/me",
  authorizeRoles("student"),
  getStudentReport
);

// Admin: department-wide reports
router.get(
  "/",
  authorizeRoles("admin"),
  getReports
);

router.get(
  "/summary",
  authorizeRoles("admin"),
  getReportSummary
);

router.get(
  "/:id",
  authorizeRoles("admin"),
  getReportById
);

module.exports = router;
