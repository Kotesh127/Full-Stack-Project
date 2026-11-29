
require("dotenv").config();

const mongoose = require("mongoose");
const Assignment = require("../models/Assignment");
const Student = require("../models/Student");

const migrateAssignments = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected.");

    const students = await Student.find({ status: "Active" })
      .select("_id rollNumber");

    const assignments = await Assignment.find();

    console.log(`Students found: ${students.length}`);
    console.log(`Assignments found: ${assignments.length}`);

    if (students.length === 0) {
      console.log("No active students found.");
      return;
    }

    let updatedCount = 0;

    for (const assignment of assignments) {
      const existingStudentIds = new Set(
        assignment.submissions.map((submission) =>
          submission.student?.toString()
        )
      );

      let addedCount = 0;

      for (const student of students) {
        if (existingStudentIds.has(student._id.toString())) {
          continue;
        }

        assignment.submissions.push({
          student: student._id,
          rollNumber: student.rollNumber,
          submittedAt: null,
          marksObtained: null,
          status: "Pending",
          remarks: ""
        });

        addedCount++;
      }

      if (addedCount > 0) {
        await assignment.save();
        updatedCount++;

        console.log(
          `${assignment.title}: added ${addedCount} student records`
        );
      }
    }

    console.log("--------------------------------");
    console.log("Migration completed successfully.");
    console.log(`Assignments updated: ${updatedCount}`);
    console.log("--------------------------------");
  } catch (error) {
    console.error("Migration failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

migrateAssignments();
