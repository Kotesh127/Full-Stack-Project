
const express = require("express");
const router = express.Router();

const Goal = require("../models/Goal");

const {
  getGoals,
  getStudentGoals,
  getGoalById,
  createGoal,
  updateGoalProgress
} = require("../controllers/goalController");

const {
  authorizeRoles
} = require("../middleware/authMiddleware");

// Admin: view all goals
router.get(
  "/",
  authorizeRoles("admin"),
  getGoals
);

// Students: view only their own goals
// Admins: view goals for any student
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

    const requestedId = req.params.studentId.toLowerCase();

    const isOwnGoalRequest =
      requestedId === String(req.user.id).toLowerCase() ||
      requestedId === String(req.user.rollNumber).toLowerCase();

    if (!isOwnGoalRequest) {
      return res.status(403).json({
        success: false,
        message: "You can only view your own goals."
      });
    }

    next();
  } catch (error) {
    console.error("Goal authorization error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to verify goal access."
    });
  }
}, getStudentGoals);

// Admin: create goals
router.post(
  "/",
  authorizeRoles("admin"),
  createGoal
);

// Students: update progress only on their own goals
// Admins: can update any goal
router.patch("/:id/progress", async (req, res, next) => {
  try {
    const goal = await Goal.findById(req.params.id);

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: "Goal not found."
      });
    }

    if (req.user.role === "admin") {
      return next();
    }

    if (req.user.role !== "student") {
      return res.status(403).json({
        success: false,
        message: "Access denied."
      });
    }

    const isOwner =
      goal.student?.toString() === req.user.id ||
      goal.rollNumber?.toLowerCase() ===
        String(req.user.rollNumber).toLowerCase();

    if (!isOwner) {
      return res.status(403).json({
        success: false,
        message: "You can only update your own goal progress."
      });
    }

    // Students must not change goal ownership or other fields.
    req.body = {
      currentValue: req.body.currentValue
    };

    next();
  } catch (error) {
    console.error("Goal progress authorization error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to verify goal ownership."
    });
  }
}, updateGoalProgress);

// Admin: retrieve individual goal
router.get(
  "/:id",
  authorizeRoles("admin"),
  getGoalById
);

module.exports = router;
