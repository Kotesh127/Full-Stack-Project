
const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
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

    totalClasses: {
      type: Number,
      required: true,
      min: 0
    },

    classesAttended: {
      type: Number,
      required: true,
      min: 0
    },

    classesAbsent: {
      type: Number,
      required: true,
      min: 0
    },

    attendancePercentage: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    },

    status: {
      type: String,
      enum: ["Good", "Low"],
      default: "Good"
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

// Prevent duplicate attendance records for the same
// student, subject and import period.
attendanceSchema.index(
  { student: 1, subject: 1 },
  { unique: true }
);

module.exports = mongoose.model("Attendance", attendanceSchema);
