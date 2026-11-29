
const mongoose = require("mongoose");
const Examination = require("../models/Examination");

// GET: Fetch all examinations
const getExaminations = async (req, res) => {
  try {
    const examinations = await Examination.find().sort({
      examDate: 1,
      startTime: 1
    });

    res.status(200).json({
      success: true,
      count: examinations.length,
      data: examinations
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve examinations",
      error: error.message
    });
  }
};

// GET: Fetch one examination by MongoDB ID
const getExaminationById = async (req, res) => {
  try {
    const examination = await Examination.findById(req.params.id);

    if (!examination) {
      return res.status(404).json({
        success: false,
        message: "Examination not found"
      });
    }

    res.status(200).json({
      success: true,
      data: examination
    });
  } catch (error) {
    const statusCode = error.name === "CastError" ? 400 : 500;

    res.status(statusCode).json({
      success: false,
      message: "Failed to retrieve examination",
      error: error.message
    });
  }
};

// POST: Create a new examination
const createExamination = async (req, res) => {
  try {
    const {
      title,
      subject,
      examDate,
      startTime,
      duration,
      totalMarks,
      passingMarks,
      room,
      examType
    } = req.body;

    // Validate required fields
    if (
      !title?.trim() ||
      !subject?.trim() ||
      !examDate ||
      !startTime ||
      !room?.trim() ||
      duration === undefined ||
      totalMarks === undefined ||
      String(duration).trim() === "" ||
      String(totalMarks).trim() === ""
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all examination details"
      });
    }

    // Validate examination date
    if (Number.isNaN(Date.parse(examDate))) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid examination date"
      });
    }

    // Validate start time
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) {
      return res.status(400).json({
        success: false,
        message: "Start time must use HH:MM format"
      });
    }

    const parsedDuration = Number(duration);
    const parsedMarks = Number(totalMarks);
    const parsedPassingMarks =
      passingMarks === undefined || passingMarks === ""
        ? 0
        : Number(passingMarks);

    if (!Number.isInteger(parsedDuration) || parsedDuration <= 0) {
      return res.status(400).json({
        success: false,
        message: "Duration must be a positive number of minutes"
      });
    }

    if (!Number.isFinite(parsedMarks) || parsedMarks <= 0) {
      return res.status(400).json({
        success: false,
        message: "Total marks must be a positive number"
      });
    }

    if (
      !Number.isFinite(parsedPassingMarks) ||
      parsedPassingMarks < 0 ||
      parsedPassingMarks > parsedMarks
    ) {
      return res.status(400).json({
        success: false,
        message: "Passing marks must be between 0 and total marks"
      });
    }

    // Create examination in MongoDB
    const newExamination = await Examination.create({
      title: title.trim(),
      subject: subject.trim(),
      examDate: new Date(examDate),
      startTime,
      duration: parsedDuration,
      totalMarks: parsedMarks,
      passingMarks: parsedPassingMarks,
      room: room.trim(),
      examType: examType || "Internal",
      status: "Upcoming",
      isDummyData: false
    });

    res.status(201).json({
      success: true,
      message: "Examination scheduled successfully",
      data: newExamination
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to create examination",
      error: error.message
    });
  }
};

module.exports = {
  getExaminations,
  getExaminationById,
  createExamination
};
