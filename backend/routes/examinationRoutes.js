
const express = require("express");
const router = express.Router();

const {
  getExaminations,
  getExaminationById,
  createExamination,
} = require("../controllers/examinationController");

const { authorizeRoles } = require("../middleware/authMiddleware");

// Admin and students can view examinations
router.get("/", getExaminations);
router.get("/:id", getExaminationById);

// Only administrators can create examinations
router.post("/", authorizeRoles("admin"), createExamination);

module.exports = router;
