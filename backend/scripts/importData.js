
require("dotenv").config();

const mongoose = require("mongoose");
const XLSX = require("xlsx");
const path = require("path");

const Student = require("../models/Student");
const Attendance = require("../models/Attendance");
const Performance = require("../models/Performance");
const Assignment = require("../models/Assignment");
const Examination = require("../models/Examination");
const Goal = require("../models/Goal");

const FILE_PATH = path.join(
  __dirname,
  "../data/SPMS_CSD_B_Dummy_Dataset.xlsx"
);

const isBlank = (value) =>
  value === undefined ||
  value === null ||
  String(value).trim() === "";

const toNumber = (value, fallback = 0) =>
  isBlank(value) ? fallback : Number(value);

const toDate = (value) => {
  if (value instanceof Date) return value;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid date found: ${value}`);
  }

  return date;
};

const readSheet = (workbook, sheetName) => {
  const sheet = workbook.Sheets[sheetName];

  if (!sheet) {
    throw new Error(`Missing worksheet: ${sheetName}`);
  }

  return XLSX.utils.sheet_to_json(sheet, {
    defval: null,
    raw: true
  });
};

const bulkUpsert = async (Model, operations) => {
  if (operations.length === 0) return;

  await Model.bulkWrite(operations, {
    ordered: true
  });
};

const importData = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from backend/.env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected.");

    const workbook = XLSX.readFile(FILE_PATH, {
      cellDates: true
    });

    console.log("Excel workbook loaded.");

    // 1. IMPORT STUDENTS

    const studentRows = readSheet(workbook, "Student Master");
    const studentOperations = [];

    for (const row of studentRows) {
      const rollNumber = String(row.HTNo || "").trim();

      if (!rollNumber) continue;

      const originalName = String(row["Full Name"] || "").trim();

      const nameProvided =
        originalName !== "" &&
        !/^Student Record \d+ \(Name missing in source\)$/i.test(
          originalName
        );

      const studentData = {
        rollNumber,
        name: nameProvided ? originalName : "Name not provided",
        nameProvided,
        department: row.Department || "CSD-B",
        semester: "4-1",
        cgpa: toNumber(row["CGPA (Dummy)"], null),
        status:
          toNumber(row["CGPA (Dummy)"], 0) < 6
            ? "At Risk"
            : "Active",
        isDummyData: true
      };

      const email = String(row.Email || "").trim();

      if (email) {
        studentData.email = email.toLowerCase();
      }

      studentOperations.push({
        updateOne: {
          filter: { rollNumber },
          update: { $set: studentData },
          upsert: true
        }
      });
    }

    await bulkUpsert(Student, studentOperations);

    console.log(`Students imported: ${studentOperations.length}`);

    // Build roll number -> MongoDB student lookup
    const students = await Student.find(
      {},
      "_id rollNumber name cgpa"
    ).lean();

    const studentMap = new Map(
      students.map((student) => [
        student.rollNumber,
        student
      ])
    );

    // 2. IMPORT ATTENDANCE

    const attendanceRows = readSheet(workbook, "Attendance");
    const attendanceOperations = [];

    for (const row of attendanceRows) {
      const student = studentMap.get(String(row.HTNo || "").trim());

      if (!student) continue;

      const totalClasses = toNumber(row["Total Classes (Dummy)"]);
      const classesAttended = toNumber(
        row["Classes Attended (Dummy)"]
      );

      const classesAbsent = toNumber(
        row["Classes Absent (Dummy)"]
      );

      const percentage =
        totalClasses > 0
          ? Number(
              ((classesAttended / totalClasses) * 100).toFixed(2)
            )
          : 0;

      const subject = String(row.Subject || "").trim();

      attendanceOperations.push({
        updateOne: {
          filter: {
            student: student._id,
            subject
          },
          update: {
            $set: {
              student: student._id,
              rollNumber: student.rollNumber,
              subject,
              totalClasses,
              classesAttended,
              classesAbsent,
              attendancePercentage: percentage,
              status: percentage < 75 ? "Low" : "Good",
              isDummyData: true
            }
          },
          upsert: true
        }
      });
    }

    await bulkUpsert(Attendance, attendanceOperations);

    console.log(`Attendance records imported: ${attendanceOperations.length}`);

    // 3. IMPORT PERFORMANCE

    const performanceRows = readSheet(workbook, "Performance");
    const performanceOperations = [];

    for (const row of performanceRows) {
      const student = studentMap.get(String(row.HTNo || "").trim());

      if (!student) continue;

      const subject = String(row.Subject || "").trim();

      performanceOperations.push({
        updateOne: {
          filter: {
            student: student._id,
            subject
          },
          update: {
            $set: {
              student: student._id,
              rollNumber: student.rollNumber,
              subject,
              internalMarks: toNumber(
                row["Internal Marks (Dummy)"]
              ),
              externalMarks: toNumber(
                row["External Marks (Dummy)"]
              ),
              totalMarks: toNumber(
                row["Total Marks (Dummy)"]
              ),
              grade: row["Grade (Dummy)"] || "",
              isDummyData: true
            }
          },
          upsert: true
        }
      });
    }

    await bulkUpsert(Performance, performanceOperations);

    console.log(`Performance records imported: ${performanceOperations.length}`);

    // 4. IMPORT ASSIGNMENTS

    const assignmentRows = readSheet(workbook, "Assignments");
    const assignmentOperations = [];

    for (const row of assignmentRows) {
      const assignmentId = String(row["Assignment ID"] || "").trim();

      if (!assignmentId) continue;

      const submissionStatus =
        row["Submission Status (Dummy)"] || "Pending";

      assignmentOperations.push({
        updateOne: {
          filter: { assignmentId },
          update: {
            $set: {
              assignmentId,
              title: row["Assignment Title"],
              subject: row.Subject,
              description: row["Description (Dummy)"] || "",
              assignedDate: toDate(row["Assigned Date (Dummy)"]),
              dueDate: toDate(row["Due Date (Dummy)"]),
              totalMarks: toNumber(row["Maximum Marks"]),
              marksObtained: toNumber(
                row["Marks Obtained (Dummy)"],
                null
              ),
              submissionStatus,
              status:
                submissionStatus === "Pending"
                  ? "Pending"
                  : "Completed",
              submissions: [],
              isDummyData: true
            }
          },
          upsert: true
        }
      });
    }

    await bulkUpsert(Assignment, assignmentOperations);

    console.log(`Assignments imported: ${assignmentOperations.length}`);

    
    // 5. IMPORT EXAMINATIONS
    

    const examinationRows = readSheet(workbook, "Examinations");
    const examinationOperations = [];

    for (const row of examinationRows) {
      const examinationId = String(
        row["Examination ID"] || ""
      ).trim();

      if (!examinationId) continue;

      examinationOperations.push({
        updateOne: {
          filter: { examinationId },
          update: {
            $set: {
              examinationId,
              title: row["Examination Name"],
              subject: row.Subject,
              examDate: toDate(
                row["Examination Date (Dummy)"]
              ),
              totalMarks: toNumber(row["Maximum Marks"]),
              sampleMarksObtained: toNumber(
                row["Marks Obtained (Dummy)"],
                null
              ),
              passingMarks: 0,
              examType: "Internal",
              status:
                row["Examination Status (Dummy)"] || "Upcoming",
              isDummyData: true
            }
          },
          upsert: true
        }
      });
    }

    await bulkUpsert(Examination, examinationOperations);

    console.log(`Examinations imported: ${examinationOperations.length}`);

   // IMPORT GOALS 
   

    const goalRows = readSheet(workbook, "Goals");
    const goalOperations = [];

    for (const row of goalRows) {
      const student = studentMap.get(String(row.HTNo || "").trim());

      if (!student) continue;

      const goalId = String(row["Goal ID"] || "").trim();

      if (!goalId) continue;

      const targetCGPA = toNumber(
        row["Target CGPA (Dummy)"]
      );

      const progress = toNumber(
        row["Current Progress Percentage (Dummy)"]
      );

      const currentValue = Number(
        ((targetCGPA * progress) / 100).toFixed(2)
      );

      const status = row["Goal Status (Dummy)"] || "Not Started";

      goalOperations.push({
        updateOne: {
          filter: { goalId },
          update: {
            $set: {
              goalId,
              student: student._id,
              rollNumber: student.rollNumber,
              studentName: student.name,
              title: row["Goal Title (Dummy)"],
              description: "Synthetic sample academic goal",
              targetCGPA,
              currentCGPA: student.cgpa,
              progress,
              targetDate: toDate(row["Target Date (Dummy)"]),
              targetValue: targetCGPA,
              currentValue,
              unit: "CGPA",
              deadline: toDate(row["Target Date (Dummy)"]),
              status,
              isDummyData: true
            }
          },
          upsert: true
        }
      });
    }

    await bulkUpsert(Goal, goalOperations);

    console.log(`Goals imported: ${goalOperations.length}`);

   
    // FINAL DATABASE COUNTS
   

    const counts = {
      students: await Student.countDocuments(),
      attendance: await Attendance.countDocuments(),
      performance: await Performance.countDocuments(),
      assignments: await Assignment.countDocuments(),
      examinations: await Examination.countDocuments(),
      goals: await Goal.countDocuments()
    };

    console.log("\n========== IMPORT SUMMARY ==========");
    console.table(counts);
    console.log("Excel import completed successfully.");
    console.log("All imported records are marked as dummy data.");
  } catch (error) {
    console.error("\nImport failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
  }
};

importData();
