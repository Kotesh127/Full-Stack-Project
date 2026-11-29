
const express = require("express");
const router = express.Router();

const {
  login,
  setStudentPassword
} = require("../controllers/authController");

const {
  authenticate,
  authorizeRoles
} = require("../middleware/authMiddleware");

router.post("/login", login);

router.put(
  "/students/:id/password",
  authenticate,
  authorizeRoles("admin"),
  setStudentPassword
);

module.exports = router;
