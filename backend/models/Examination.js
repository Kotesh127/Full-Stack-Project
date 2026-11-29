
const mongoose = require("mongoose");

const examinationSchema = new mongoose.Schema(
  {
    examinationId: {
      type: String,
      trim: true,
      sparse: true,
      unique: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    subject: {
      type: String,
      required: true,
      trim: true
    },

    examType: {
      type: String,
      enum: ["Internal", "External", "Practical", "Semester"],
      default: "Internal"
    },

    examDate: {
      type: Date,
      required: true
    },

    startTime: {
      type: String,
      default: null
    },

    duration: {
      type: Number,
      default: null,
      min: 1
    },

    totalMarks: {
      type: Number,
      required: true,
      min: 1
    },

    passingMarks: {
      type: Number,
      default: 0,
      min: 0
    },

    sampleMarksObtained: {
      type: Number,
      default: null,
      min: 0
    },

    room: {
      type: String,
      default: "Not assigned"
    },

    status: {
      type: String,
      enum: ["Upcoming", "Ongoing", "Completed"],
      default: "Upcoming"
    },

    isDummyData: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Examination", examinationSchema);
