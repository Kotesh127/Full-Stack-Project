
const Student = require("../models/Student");
const Attendance = require("../models/Attendance");
const Performance = require("../models/Performance");
const Assignment = require("../models/Assignment");
const Goal = require("../models/Goal");

const getStudentReport = async (req, res) => {
  try {
    const student = await Student.findById(req.user.id).select(
      "name nameProvided rollNumber department semester cgpa status"
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found."
      });
    }

    const [
      attendanceRecords,
      performanceRecords,
      assignments,
      goals
    ] = await Promise.all([
      Attendance.find({ student: student._id }),
      Performance.find({ student: student._id }).sort({ subject: 1 }),
      Assignment.find({
        "submissions.student": student._id
      }),
      Goal.find({
        $or: [
          { student: student._id },
          { rollNumber: student.rollNumber }
        ]
      })
    ]);

    const totalClasses = attendanceRecords.reduce(
      (sum, record) => sum + Number(record.totalClasses || 0),
      0
    );

    const classesAttended = attendanceRecords.reduce(
      (sum, record) => sum + Number(record.classesAttended || 0),
      0
    );

    const attendancePercentage = totalClasses
      ? Number(((classesAttended / totalClasses) * 100).toFixed(2))
      : null;

    const subjectPerformance = performanceRecords.map((record) => ({
      subject: record.subject,
      internalMarks: record.internalMarks,
      externalMarks: record.externalMarks,
      totalMarks: record.totalMarks,
      grade: record.grade
    }));

    const averageMarks = performanceRecords.length
      ? Number((
          performanceRecords.reduce(
            (sum, record) => sum + Number(record.totalMarks || 0),
            0
          ) / performanceRecords.length
        ).toFixed(2))
      : null;

    const submissionRecords = assignments
      .map((assignment) => {
        const submission = assignment.submissions.find(
          (item) => item.student?.toString() === student._id.toString()
        );

        if (!submission) return null;

        return {
          assignmentTitle: assignment.title,
          subject: assignment.subject,
          dueDate: assignment.dueDate,
          status: submission.status,
          marksObtained: submission.marksObtained,
          totalMarks: assignment.totalMarks
        };
      })
      .filter(Boolean);

    const completedGoals = goals.filter(
      (goal) => goal.status === "Completed"
    ).length;

    const averageGoalProgress = goals.length
      ? Number((
          goals.reduce(
            (sum, goal) => sum + Number(goal.progress || 0),
            0
          ) / goals.length
        ).toFixed(2))
      : 0;

    return res.status(200).json({
      success: true,
      data: {
        student: {
          name: student.nameProvided === false
            ? "Name not provided"
            : student.name,
          rollNumber: student.rollNumber,
          department: student.department,
          semester: student.semester,
          cgpa: student.cgpa,
          status: student.status
        },
        attendance: {
          totalClasses,
          classesAttended,
          classesAbsent: totalClasses - classesAttended,
          attendancePercentage
        },
        performance: {
          subjectCount: performanceRecords.length,
          averageMarks,
          subjects: subjectPerformance
        },
        assignments: {
          total: submissionRecords.length,
          submitted: submissionRecords.filter(
            (item) => item.status === "Submitted"
          ).length,
          late: submissionRecords.filter(
            (item) => item.status === "Late"
          ).length,
          pending: submissionRecords.filter(
            (item) => item.status === "Pending"
          ).length,
          records: submissionRecords
        },
        goals: {
          total: goals.length,
          completed: completedGoals,
          averageProgress: averageGoalProgress,
          records: goals.map((goal) => ({
            title: goal.title,
            progress: goal.progress,
            status: goal.status,
            deadline: goal.deadline
          }))
        }
      }
    });
  } catch (error) {
    console.error("Student report error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate student report."
    });
  }
};

module.exports = { getStudentReport };
