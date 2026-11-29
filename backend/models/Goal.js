
const mongoose = require("mongoose");

const goalSchema = new mongoose.Schema(
  {
    goalId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },

    rollNumber: {
      type: String,
      required: true,
      trim: true
    },

    studentName: {
      type: String,
      required: true,
      trim: true
    },

    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      default: "",
      trim: true
    },

    targetCGPA: {
      type: Number,
      min: 0,
      max: 10,
      default: null
    },

    currentCGPA: {
      type: Number,
      min: 0,
      max: 10,
      default: null
    },

    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    targetDate: {
      type: Date,
      default: null
    },

    // Fields retained for the existing Goals frontend
    targetValue: {
      type: Number,
      min: 0
    },

    currentValue: {
      type: Number,
      min: 0
    },

    unit: {
      type: String,
      trim: true
    },

    deadline: {
      type: Date
    },

    status: {
      type: String,
      enum: ["Not Started", "In Progress", "Completed"],
      default: "Not Started"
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

module.exports = mongoose.model("Goal", goalSchema);
