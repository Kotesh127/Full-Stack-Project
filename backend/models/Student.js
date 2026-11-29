
const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    rollNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    nameProvided: {
      type: Boolean,
      default: true
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true
    },
    department: {
      type: String,
      required: true,
      trim: true
    },
    semester: {
      type: String,
      required: true,
      trim: true,
      default: "4-1"
    },
    cgpa: {
      type: Number,
      default: null,
      min: 0,
      max: 10
    },
    status: {
      type: String,
      enum: ["Active", "At Risk"],
      default: "Active"
    },
    passwordHash: {
      type: String,
      select: false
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

module.exports = mongoose.model("Student", studentSchema);
