
const mongoose = require("mongoose");

const submissionSchema = new mongoose.Schema(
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
    submittedAt: {
      type: Date,
      default: null
    },
    marksObtained: {
      type: Number,
      default: null,
      min: 0
    },
    status: {
      type: String,
      enum: ["Pending", "Submitted", "Late"],
      default: "Pending"
    },
    remarks: {
      type: String,
      default: ""
    }
  },
  { timestamps: true }
);

const assignmentSchema = new mongoose.Schema(
  {
    assignmentId: {
      type: String,
      unique: true,
      sparse: true,
      trim: true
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
    description: {
      type: String,
      default: "",
      trim: true
    },
    assignedDate: {
      type: Date,
      required: true
    },
    dueDate: {
      type: Date,
      required: true
    },
    totalMarks: {
      type: Number,
      required: true,
      min: 1
    },
    submissions: {
      type: [submissionSchema],
      default: []
    },
    isDummyData: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Assignment", assignmentSchema);
