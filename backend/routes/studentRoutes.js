
const express = require("express");
const router = express.Router();

const {
  getStudents,
  getStudentById,
  createStudent,
  getPerformance,
  getSubjectPerformance,
  getDetailedPerformance,
  getMyPerformance
} = require("../controllers/studentController");

const {
  authorizeRoles
} = require("../middleware/authMiddleware");

// Student-specific endpoint
router.get(
  "/me/performance",
  authorizeRoles("student"),
  getMyPerformance
);

// Admin-only performance endpoints
router.get(
  "/performance/subjects",
  authorizeRoles("admin"),
  getSubjectPerformance
);

router.get(
  "/performance/details",
  authorizeRoles("admin"),
  getDetailedPerformance
);

router.get(
  "/performance",
  authorizeRoles("admin"),
  getPerformance
);

// Admin-only student list
router.get(
  "/",
  authorizeRoles("admin"),
  getStudents
);

// Admin can access any student profile.
// Student can access only their own profile.
router.get("/:id", (req, res, next) => {
  if (
    req.user.role === "admin" ||
    req.user.id === req.params.id
  ) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "You can only access your own profile."
  });
}, getStudentById);

// Admin-only student creation
router.post(
  "/",
  authorizeRoles("admin"),
  createStudent
);

module.exports = router;
