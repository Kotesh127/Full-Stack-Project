
const mongoose = require("mongoose");
const Attendance = require("../models/Attendance");

// GET: Retrieve all attendance records
const getAttendance = async (req, res) => {
  try {
    const records = await Attendance.find()
      .populate("student", "name rollNumber")
      .sort({ rollNumber: 1, subject: 1 });

    const attendanceData = records.map((record) => {
      const percentage =
        record.totalClasses > 0
          ? (record.classesAttended / record.totalClasses) * 100
          : 0;

      return {
        ...record.toObject(),
        attendancePercentage: Number(percentage.toFixed(2)),
        status: percentage < 75 ? "Low Attendance" : "Present"
      };
    });

    res.status(200).json({
      success: true,
      count: attendanceData.length,
      data: attendanceData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve attendance records",
      error: error.message
    });
  }
};

// GET: Retrieve overall attendance summary for a student
const getAttendanceByStudentId = async (req, res) => {
  try {
    const { studentId } = req.params;

    let filter;

    if (mongoose.Types.ObjectId.isValid(studentId)) {
      filter = { student: studentId };
    } else {
      filter = { rollNumber: studentId };
    }

    const records = await Attendance.find(filter)
      .populate("student", "name rollNumber");

    if (records.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Attendance record not found"
      });
    }

    const totalClasses = records.reduce(
      (sum, record) => sum + record.totalClasses,
      0
    );

    const classesAttended = records.reduce(
      (sum, record) => sum + record.classesAttended,
      0
    );

    const classesAbsent = records.reduce(
      (sum, record) => sum + record.classesAbsent,
      0
    );

    const percentage =
      totalClasses > 0
        ? (classesAttended / totalClasses) * 100
        : 0;

    res.status(200).json({
      success: true,
      data: {
        student: records[0].student,
        studentId: records[0].student?._id,
        rollNumber: records[0].rollNumber,
        totalClasses,
        classesAttended,
        classesAbsent,
        attendancePercentage: Number(percentage.toFixed(2)),
        status: percentage < 75 ? "Low Attendance" : "Present",
        subjectRecords: records
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve student attendance",
      error: error.message
    });
  }
};

module.exports = {
  getAttendance,
  getAttendanceByStudentId
};
