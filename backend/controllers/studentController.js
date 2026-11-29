
const Student = require("../models/Student");
const Performance = require("../models/Performance");

// Escape special characters in search input
const escapeRegex = (value) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

// GET: Retrieve all students and support searching
const getStudents = async (req, res) => {
  try {
    const { search } = req.query;
    let filter = {};

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), "i");

      filter = {
        $or: [
          { name: searchRegex },
          { rollNumber: searchRegex },
          { email: searchRegex }
        ]
      };
    }

    const students = await Student.find(filter).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: students.length,
      data: students
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve students",
      error: error.message
    });
  }
};

// GET: Retrieve a student by MongoDB ID
const getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    res.status(200).json({
      success: true,
      data: student
    });
  } catch (error) {
    const statusCode = error.name === "CastError" ? 400 : 500;

    res.status(statusCode).json({
      success: false,
      message: "Failed to retrieve student",
      error: error.message
    });
  }
};

// POST: Create a new student
const createStudent = async (req, res) => {
  try {
    const {
      rollNumber,
      name,
      email,
      department,
      semester,
      cgpa,
      status
    } = req.body;

    if (!rollNumber || !name || !department || !semester) {
      return res.status(400).json({
        success: false,
        message: "Please provide roll number, name, department and semester"
      });
    }

    const studentData = {
      rollNumber: rollNumber.trim(),
      name: name.trim(),
      department: department.trim(),
      semester: semester.trim()
    };

    if (email && email.trim() !== "") {
      studentData.email = email.trim().toLowerCase();
    }

    if (cgpa !== undefined && cgpa !== null && cgpa !== "") {
      studentData.cgpa = Number(cgpa);
    }

    if (status) {
      studentData.status = status;
    }

    const student = await Student.create(studentData);

    res.status(201).json({
      success: true,
      message: "Student created successfully",
      data: student
    });
  } catch (error) {
    if (error.code === 11000) {
      const duplicateField = Object.keys(error.keyPattern || {})[0];

      return res.status(409).json({
        success: false,
        message: `A student with this ${duplicateField || "information"} already exists`
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create student",
      error: error.message
    });
  }
};

// GET: Retrieve student performance overview (Admin)
const getPerformance = async (req, res) => {
  try {
    const students = await Student.find().sort({ name: 1 });

    const studentsWithPerformance = students.map((student) => {
      const studentData = student.toObject();

      return {
        ...studentData,
        status:
          student.cgpa === null || student.cgpa === undefined
            ? "Not Available"
            : student.cgpa < 6
              ? "At Risk"
              : "Active"
      };
    });

    const studentsWithCGPA = students.filter(
      (student) =>
        student.cgpa !== null && student.cgpa !== undefined
    );

    const totalCGPA = studentsWithCGPA.reduce(
      (sum, student) => sum + student.cgpa,
      0
    );

    const averageCGPA =
      studentsWithCGPA.length > 0
        ? Number((totalCGPA / studentsWithCGPA.length).toFixed(2))
        : null;

    res.status(200).json({
      success: true,
      count: students.length,
      averageCGPA,
      data: studentsWithPerformance
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve performance data",
      error: error.message
    });
  }
};

// GET: Calculate average marks for each subject (Admin)
const getSubjectPerformance = async (req, res) => {
  try {
    const subjectPerformance = await Performance.aggregate([
      {
        $group: {
          _id: "$subject",
          averageMarks: { $avg: "$totalMarks" },
          totalRecords: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          subject: "$_id",
          avgScore: { $round: ["$averageMarks", 2] },
          totalRecords: 1
        }
      },
      {
        $sort: { subject: 1 }
      }
    ]);

    res.status(200).json({
      success: true,
      count: subjectPerformance.length,
      data: subjectPerformance
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve subject performance",
      error: error.message
    });
  }
};

// GET: Retrieve all students' detailed performance (Admin)
const getDetailedPerformance = async (req, res) => {
  try {
    const records = await Performance.find()
      .populate("student", "name rollNumber department semester")
      .sort({ rollNumber: 1, subject: 1 });

    const data = records.map((record) => ({
      _id: record._id,
      rollNumber: record.rollNumber,
      studentName: record.student?.name || "Name not provided",
      department: record.student?.department || "CSD-B",
      semester: record.student?.semester || "4-1",
      subject: record.subject,
      internalMarks: record.internalMarks,
      externalMarks: record.externalMarks,
      totalMarks: record.totalMarks,
      grade: record.grade
    }));

    res.status(200).json({
      success: true,
      count: data.length,
      data
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve detailed performance",
      error: error.message
    });
  }
};

// GET: Retrieve only the authenticated student's performance
const getMyPerformance = async (req, res) => {
  try {
    const records = await Performance.find({
      rollNumber: req.user.rollNumber
    })
      .populate("student", "name rollNumber department semester")
      .sort({ subject: 1 });

    const data = records.map((record) => ({
      _id: record._id,
      rollNumber: record.rollNumber,
      studentName: record.student?.name || "Name not provided",
      department: record.student?.department || "CSD-B",
      semester: record.student?.semester || "4-1",
      subject: record.subject,
      internalMarks: record.internalMarks,
      externalMarks: record.externalMarks,
      totalMarks: record.totalMarks,
      grade: record.grade
    }));

    res.status(200).json({
      success: true,
      count: data.length,
      data
    });
  } catch (error) {
    console.error("Student performance error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve your performance",
      error: error.message
    });
  }
};

module.exports = {
  getStudents,
  getStudentById,
  createStudent,
  getPerformance,
  getSubjectPerformance,
  getDetailedPerformance,
  getMyPerformance
};
