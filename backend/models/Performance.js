
const mongoose = require("mongoose");

const performanceSchema = new mongoose.Schema(
  {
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

    subject: {
      type: String,
      required: true,
      trim: true
    },

    internalMarks: {
      type: Number,
      required: true,
      min: 0
    },

    externalMarks: {
      type: Number,
      required: true,
      min: 0
    },

    totalMarks: {
      type: Number,
      required: true,
      min: 0
    },

    grade: {
      type: String,
      trim: true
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

// One performance record per student per subject.
performanceSchema.index(
  { student: 1, subject: 1 },
  { unique: true }
);

module.exports = mongoose.model("Performance", performanceSchema);
