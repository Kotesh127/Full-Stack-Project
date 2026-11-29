
const Student = require("../models/Student");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const generateToken = (user, role) => {
  return jwt.sign(
    {
      id: user._id.toString(),
      rollNumber: user.rollNumber || null,
      role
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

const login = async (req, res) => {
  try {
    const { role, rollNumber, username, password } = req.body;

    if (!password || !role) {
      return res.status(400).json({
        success: false,
        message: "Role and password are required."
      });
    }

    // Admin login using environment-configured credentials
    if (role === "admin") {
      const adminUsername = process.env.ADMIN_USERNAME;
      const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

      if (!adminUsername || !adminPasswordHash) {
        return res.status(500).json({
          success: false,
          message: "Admin login is not configured."
        });
      }

      const usernameMatches = username === adminUsername;
      const passwordMatches = await bcrypt.compare(
        password,
        adminPasswordHash
      );

      if (!usernameMatches || !passwordMatches) {
        return res.status(401).json({
          success: false,
          message: "Invalid admin credentials."
        });
      }

      const admin = {
        _id: "admin",
        name: "Administrator"
      };

      return res.status(200).json({
        success: true,
        message: "Admin login successful.",
        token: generateToken(admin, "admin"),
        user: {
          id: admin._id,
          name: admin.name,
          role: "admin"
        }
      });
    }

    // Student login
    if (role === "student") {
      if (!rollNumber) {
        return res.status(400).json({
          success: false,
          message: "Roll number is required."
        });
      }

      const student = await Student.findOne({
        rollNumber: rollNumber.trim().toUpperCase()
      }).select("+passwordHash");

      if (!student || !student.passwordHash) {
        return res.status(401).json({
          success: false,
          message: "Invalid credentials or password not yet configured."
        });
      }

      const passwordMatches = await bcrypt.compare(
        password,
        student.passwordHash
      );

      if (!passwordMatches) {
        return res.status(401).json({
          success: false,
          message: "Invalid roll number or password."
        });
      }

      return res.status(200).json({
        success: true,
        message: "Student login successful.",
        token: generateToken(student, "student"),
        user: {
          id: student._id,
          rollNumber: student.rollNumber,
          name: student.name,
          department: student.department,
          semester: student.semester,
          cgpa: student.cgpa,
          role: "student"
        }
      });
    }

    return res.status(400).json({
      success: false,
      message: "Invalid user role."
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed."
    });
  }
};

// Admin-only initial password setup for a student
const setStudentPassword = async (req, res) => {
  try {
    const { password } = req.body;

    if (!password || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters."
      });
    }

    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found."
      });
    }

    student.passwordHash = await bcrypt.hash(password, 12);
    await student.save();

    return res.status(200).json({
      success: true,
      message: "Student password configured successfully."
    });
  } catch (error) {
    console.error("Password setup error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to configure student password."
    });
  }
};

module.exports = {
  login,
  setStudentPassword
};
