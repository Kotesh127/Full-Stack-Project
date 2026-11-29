
const mongoose = require("mongoose");
const Goal = require("../models/Goal");
const Student = require("../models/Student");

const calculateProgress = (current, target) => {
  if (target <= 0) return 0;
  return Math.min(100, Number(((current / target) * 100).toFixed(2)));
};

const calculateStatus = (current, target) => {
  if (current >= target) return "Completed";
  if (current > 0) return "In Progress";
  return "Not Started";
};

// GET: Fetch all goals
const getGoals = async (req, res) => {
  try {
    const goals = await Goal.find()
      .populate("student", "name rollNumber")
      .sort({ deadline: 1 });

    res.status(200).json({
      success: true,
      count: goals.length,
      data: goals
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve goals",
      error: error.message
    });
  }
};

// GET: Fetch goals belonging to one student
const getStudentGoals = async (req, res) => {
  try {
    const { studentId } = req.params;

    let student = null;

    if (mongoose.Types.ObjectId.isValid(studentId)) {
      student = await Student.findById(studentId);
    }

    if (!student) {
      student = await Student.findOne({
        rollNumber: studentId
      });
    }

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const goals = await Goal.find({
      $or: [
        { student: student._id },
        { rollNumber: student.rollNumber }
      ]
    })
      .populate("student", "name rollNumber")
      .sort({ deadline: 1 });

    res.status(200).json({
      success: true,
      count: goals.length,
      data: goals
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve student goals",
      error: error.message
    });
  }
};

// GET: Fetch one goal
const getGoalById = async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id)
      .populate("student", "name rollNumber");

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: "Goal not found"
      });
    }

    res.status(200).json({
      success: true,
      data: goal
    });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({
      success: false,
      message: "Failed to retrieve goal",
      error: error.message
    });
  }
};

// POST: Create a new goal
const createGoal = async (req, res) => {
  try {
    const {
      studentId,
      studentName,
      title,
      description,
      targetValue,
      currentValue,
      unit,
      deadline
    } = req.body;

    if (
      !studentId ||
      !studentName?.trim() ||
      !title?.trim() ||
      targetValue === undefined ||
      currentValue === undefined ||
      String(targetValue).trim() === "" ||
      String(currentValue).trim() === "" ||
      !unit?.trim() ||
      !deadline
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required goal details"
      });
    }

    const target = Number(targetValue);
    const current = Number(currentValue);

    if (
      !Number.isFinite(target) ||
      !Number.isFinite(current) ||
      target <= 0 ||
      current < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Target must be positive and current progress cannot be negative"
      });
    }

    if (Number.isNaN(Date.parse(deadline))) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid deadline"
      });
    }

    let student;

    if (mongoose.Types.ObjectId.isValid(studentId)) {
      student = await Student.findById(studentId);
    }

    if (!student) {
      student = await Student.findOne({
        rollNumber: studentId
      });
    }

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const goal = await Goal.create({
      student: student._id,
      rollNumber: student.rollNumber,
      studentName: student.name,
      title: title.trim(),
      description: description?.trim() || "",
      targetValue: target,
      currentValue: current,
      unit: unit.trim(),
      deadline: new Date(deadline),
      progress: calculateProgress(current, target),
      status: calculateStatus(current, target),
      isDummyData: false
    });

    res.status(201).json({
      success: true,
      message: "Goal created successfully",
      data: goal
    });
  } catch (error) {
    res.status(error.name === "ValidationError" ? 400 : 500).json({
      success: false,
      message: "Failed to create goal",
      error: error.message
    });
  }
};

// PATCH: Update goal progress
const updateGoalProgress = async (req, res) => {
  try {
    const { currentValue } = req.body;

    if (
      currentValue === undefined ||
      String(currentValue).trim() === "" ||
      !Number.isFinite(Number(currentValue)) ||
      Number(currentValue) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a valid non-negative current value"
      });
    }

    const goal = await Goal.findById(req.params.id);

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: "Goal not found"
      });
    }

    const current = Number(currentValue);

    goal.currentValue = current;
    goal.progress = calculateProgress(current, goal.targetValue);
    goal.status = calculateStatus(current, goal.targetValue);

    await goal.save();

    res.status(200).json({
      success: true,
      message: "Goal progress updated successfully",
      data: goal
    });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({
      success: false,
      message: "Failed to update goal progress",
      error: error.message
    });
  }
};

module.exports = {
  getGoals,
  getStudentGoals,
  getGoalById,
  createGoal,
  updateGoalProgress
};
