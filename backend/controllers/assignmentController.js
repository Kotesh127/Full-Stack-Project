
const Assignment = require("../models/Assignment");
const Student = require("../models/Student");

// Helper: Find a student using MongoDB ID or college roll number.
const findStudent = async (studentId) => {
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(String(studentId));

  return Student.findOne(
    isObjectId
      ? { _id: studentId }
      : { rollNumber: studentId }
  );
};

// Helper: Add missing Pending submission records for active students.
// Existing submissions are never overwritten.
const ensureSubmissionRecords = async (assignment) => {
  const students = await Student.find({ status: "Active" })
    .select("_id name rollNumber");

  const existingStudentIds = new Set(
    (assignment.submissions || [])
      .filter((submission) => submission.student)
      .map((submission) => submission.student.toString())
  );

  const existingRollNumbers = new Set(
    (assignment.submissions || [])
      .map((submission) => submission.rollNumber)
      .filter(Boolean)
  );

  let updated = false;

  for (const student of students) {
    const studentId = student._id.toString();

    if (
      !existingStudentIds.has(studentId) &&
      !existingRollNumbers.has(student.rollNumber)
    ) {
      assignment.submissions.push({
        student: student._id,
        rollNumber: student.rollNumber,
        submittedAt: null,
        marksObtained: null,
        status: "Pending",
        remarks: "",
      });

      updated = true;
    }
  }

  if (updated) {
    await assignment.save();
  }
};

// GET: Fetch all assignments (Admin)
const getAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .sort({ dueDate: 1 });

    res.status(200).json({
      success: true,
      count: assignments.length,
      data: assignments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve assignments",
      error: error.message,
    });
  }
};

// GET: Fetch one assignment with all student submissions (Admin)
const getAssignmentById = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    // Repair missing submission records for older assignments.
    await ensureSubmissionRecords(assignment);

    // Populate student information.
    await assignment.populate(
      "submissions.student",
      "name rollNumber"
    );

    const result = assignment.toObject();

    result.submissions = (result.submissions || []).map(
      (submission) => ({
        ...submission,
        rollNumber:
          submission.rollNumber ||
          submission.student?.rollNumber ||
          "N/A",
        studentName:
          submission.student?.name || "N/A",
      })
    );

    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(
      error.name === "CastError" ? 400 : 500
    ).json({
      success: false,
      message: "Failed to retrieve assignment",
      error: error.message,
    });
  }
};

// POST: Create assignment and initialize student submissions (Admin)
const createAssignment = async (req, res) => {
  try {
    const {
      title,
      subject,
      description,
      assignedDate,
      dueDate,
      totalMarks,
    } = req.body;

    if (
      !title?.trim() ||
      !subject?.trim() ||
      !assignedDate ||
      !dueDate ||
      totalMarks === undefined ||
      String(totalMarks).trim() === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required assignment details",
      });
    }

    const marks = Number(totalMarks);

    if (!Number.isFinite(marks) || marks <= 0) {
      return res.status(400).json({
        success: false,
        message: "Total marks must be a positive number",
      });
    }

    if (
      Number.isNaN(Date.parse(assignedDate)) ||
      Number.isNaN(Date.parse(dueDate))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid assignment dates",
      });
    }

    if (new Date(dueDate) < new Date(assignedDate)) {
      return res.status(400).json({
        success: false,
        message: "Due date cannot be before assigned date",
      });
    }

    const students = await Student.find({ status: "Active" })
      .select("_id rollNumber");

    const submissions = students.map((student) => ({
      student: student._id,
      rollNumber: student.rollNumber,
      submittedAt: null,
      marksObtained: null,
      status: "Pending",
      remarks: "",
    }));

    const newAssignment = await Assignment.create({
      title: title.trim(),
      subject: subject.trim(),
      description: description?.trim() || "",
      assignedDate: new Date(assignedDate),
      dueDate: new Date(dueDate),
      totalMarks: marks,
      submissions,
      isDummyData: false,
    });

    res.status(201).json({
      success: true,
      message: "Assignment created successfully",
      data: newAssignment,
    });
  } catch (error) {
    res.status(
      error.name === "ValidationError" ? 400 : 500
    ).json({
      success: false,
      message: "Failed to create assignment",
      error: error.message,
    });
  }
};

// POST: Submit assignment (Student)
const submitAssignment = async (req, res) => {
  try {
    const { studentId, remarks } = req.body;

    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: "Student ID is required",
      });
    }

    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    const student = await findStudent(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    let submission = assignment.submissions.find(
      (item) =>
        item.student?.toString() === student._id.toString()
    );

    // Support older assignments without an initialized student record.
    if (!submission) {
      submission = assignment.submissions.create({
        student: student._id,
        rollNumber: student.rollNumber,
        submittedAt: null,
        marksObtained: null,
        status: "Pending",
        remarks: "",
      });

      assignment.submissions.push(submission);
    }

    if (submission.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "Assignment has already been submitted",
      });
    }

    submission.submittedAt = new Date();

    submission.status =
      submission.submittedAt > assignment.dueDate
        ? "Late"
        : "Submitted";

    submission.remarks = remarks?.trim() || "";

    await assignment.save();

    res.status(200).json({
      success: true,
      message: "Assignment submitted successfully",
      data: submission,
    });
  } catch (error) {
    res.status(
      error.name === "CastError" ? 400 : 500
    ).json({
      success: false,
      message: "Failed to submit assignment",
      error: error.message,
    });
  }
};

// GET: Fetch assignments for one student
const getStudentAssignments = async (req, res) => {
  try {
    const student = await findStudent(req.params.studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const assignments = await Assignment.find({
      "submissions.student": student._id,
    }).sort({ dueDate: 1 });

    const studentAssignments = assignments.map((assignment) => {
      const submission = assignment.submissions.find(
        (item) =>
          item.student?.toString() === student._id.toString()
      );

      if (!submission) return null;

      return {
        _id: assignment._id,
        title: assignment.title,
        subject: assignment.subject,
        description: assignment.description,
        assignedDate: assignment.assignedDate,
        dueDate: assignment.dueDate,
        totalMarks: assignment.totalMarks,
        status: submission.status,
        submittedAt: submission.submittedAt,
        marksObtained: submission.marksObtained,
        remarks: submission.remarks,
      };
    }).filter(Boolean);

    res.status(200).json({
      success: true,
      count: studentAssignments.length,
      data: studentAssignments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve student assignments",
      error: error.message,
    });
  }
};

// PATCH: Grade a student's assignment (Admin)
const gradeAssignment = async (req, res) => {
  try {
    const { studentId, marksObtained, remarks } = req.body;

    if (
      !studentId ||
      marksObtained === undefined ||
      !Number.isFinite(Number(marksObtained))
    ) {
      return res.status(400).json({
        success: false,
        message: "Student ID and valid marks are required",
      });
    }

    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found",
      });
    }

    const student = await findStudent(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const submission = assignment.submissions.find(
      (item) =>
        item.student?.toString() === student._id.toString()
    );

    if (!submission || submission.status === "Pending") {
      return res.status(400).json({
        success: false,
        message: "Student must submit before grading",
      });
    }

    const marks = Number(marksObtained);

    if (marks < 0 || marks > assignment.totalMarks) {
      return res.status(400).json({
        success: false,
        message: `Marks must be between 0 and ${assignment.totalMarks}`,
      });
    }

    submission.marksObtained = marks;
    submission.remarks = remarks?.trim() || submission.remarks;

    await assignment.save();

    res.status(200).json({
      success: true,
      message: "Assignment graded successfully",
      data: submission,
    });
  } catch (error) {
    res.status(
      error.name === "CastError" ? 400 : 500
    ).json({
      success: false,
      message: "Failed to grade assignment",
      error: error.message,
    });
  }
};

module.exports = {
  getAssignments,
  getAssignmentById,
  createAssignment,
  submitAssignment,
  getStudentAssignments,
  gradeAssignment,
};
