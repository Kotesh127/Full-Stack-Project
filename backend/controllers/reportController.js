
const reports = require("../models/Report");

const Student = require("../models/Student");
const Attendance = require("../models/Attendance");
const Assignment = require("../models/Assignment");

// GET: Fetch all available report types
const getReports = (req, res) => {
  res.status(200).json({
    success: true,
    count: reports.length,
    data: reports
  });
};

// GET: Generate live summary report using MongoDB
const getReportSummary = async (req, res) => {
  try {
    const [
      students,
      attendanceRecords,
      assignments
    ] = await Promise.all([
      Student.find({}, "cgpa"),
      Attendance.find({}, "totalClasses classesAttended"),
      Assignment.find({}, "status")
    ]);

    // Total students
    const totalStudents = students.length;

    // Calculate average CGPA using available values
    const studentsWithCGPA = students.filter(
      (student) =>
        student.cgpa !== null &&
        student.cgpa !== undefined
    );

    const averageCgpa =
      studentsWithCGPA.length > 0
        ? studentsWithCGPA.reduce(
            (sum, student) => sum + student.cgpa,
            0
          ) / studentsWithCGPA.length
        : 0;

    // Calculate overall attendance percentage
    const totalClasses = attendanceRecords.reduce(
      (sum, record) => sum + record.totalClasses,
      0
    );

    const totalClassesAttended = attendanceRecords.reduce(
      (sum, record) => sum + record.classesAttended,
      0
    );

    const averageAttendance =
      totalClasses > 0
        ? (totalClassesAttended / totalClasses) * 100
        : 0;

    // Count subject-wise records below 75%
    const lowAttendanceCount = attendanceRecords.filter(
      (record) => {
        const percentage =
          record.totalClasses > 0
            ? (record.classesAttended / record.totalClasses) * 100
            : 0;

        return percentage < 75;
      }
    ).length;

    // Assignment statistics
    const pendingAssignments = assignments.filter(
      (assignment) => assignment.status === "Pending"
    ).length;

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        averageCgpa: Number(averageCgpa.toFixed(2)),
        averageAttendance: Number(averageAttendance.toFixed(2)),
        lowAttendanceCount,
        totalAssignments: assignments.length,
        pendingAssignments,
        generatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to generate report summary",
      error: error.message
    });
  }
};

// GET: Fetch one predefined report by ID
const getReportById = (req, res) => {
  const report = reports.find(
    (item) => String(item.id) === req.params.id
  );

  if (!report) {
    return res.status(404).json({
      success: false,
      message: "Report not found"
    });
  }

  res.status(200).json({
    success: true,
    data: report
  });
};

module.exports = {
  getReports,
  getReportSummary,
  getReportById
};
