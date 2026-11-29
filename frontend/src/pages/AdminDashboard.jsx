
import React, { useEffect, useMemo, useState } from "react";
import StatCard from "../components/StatCard";
import PerformanceChart from "../components/PerformanceChart";
import API from "../services/api";

export default function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [examinations, setExaminations] = useState([]);
  const [subjectPerformance, setSubjectPerformance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        studentsResponse,
        performanceResponse,
        attendanceResponse,
        assignmentResponse,
        examinationResponse
      ] = await Promise.all([
        API.get("/students"),
        API.get("/students/performance/subjects"),
        API.get("/attendance"),
        API.get("/assignments"),
        API.get("/examinations")
      ]);

      setStudents(studentsResponse.data.data || []);
      setAttendance(attendanceResponse.data.data || []);
      setAssignments(assignmentResponse.data.data || []);
      setExaminations(examinationResponse.data.data || []);

      setSubjectPerformance(performanceResponse.data.data || []);
    } catch (err) {
      console.error("Dashboard fetch failed:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Student statistics
  const totalStudents = students.length;

  const validCGPAs = students
    .map((student) => Number(student.cgpa))
    .filter(
      (cgpa) =>
        Number.isFinite(cgpa) &&
        cgpa >= 0 &&
        cgpa <= 10
    );

  const averageCGPA = validCGPAs.length
    ? (
        validCGPAs.reduce((sum, cgpa) => sum + cgpa, 0) /
        validCGPAs.length
      ).toFixed(2)
    : "N/A";

  const atRiskStudents = students.filter(
    (student) =>
      student.cgpa != null &&
      Number.isFinite(Number(student.cgpa)) &&
      Number(student.cgpa) < 6
  ).length;

  // Attendance statistics
  const totalClasses = attendance.reduce(
    (sum, record) => sum + Number(record.totalClasses || 0),
    0
  );

  const attendedClasses = attendance.reduce(
    (sum, record) => sum + Number(record.classesAttended || 0),
    0
  );

  const averageAttendance = totalClasses
    ? `${((attendedClasses / totalClasses) * 100).toFixed(1)}%`
    : "N/A";

  const lowAttendanceStudents = useMemo(() => {
    const studentAttendance = {};

    attendance.forEach((record) => {
      const rollNumber = record.rollNumber;
      if (!rollNumber) return;

      if (!studentAttendance[rollNumber]) {
        studentAttendance[rollNumber] = {
          total: 0,
          attended: 0
        };
      }

      studentAttendance[rollNumber].total +=
        Number(record.totalClasses || 0);

      studentAttendance[rollNumber].attended +=
        Number(record.classesAttended || 0);
    });

    return Object.values(studentAttendance).filter((record) => {
      const percentage = record.total
        ? (record.attended / record.total) * 100
        : 0;

      return record.total > 0 && percentage < 75;
    }).length;
  }, [attendance]);

  // Assignment statistics
  const totalAssignments = assignments.length;

  const assignmentSubmissions = assignments.flatMap(
    (assignment) => assignment.submissions || []
  );

  const pendingSubmissions = assignmentSubmissions.filter(
    (submission) => submission.status === "Pending"
  ).length;

  const submittedSubmissions = assignmentSubmissions.filter(
    (submission) =>
      submission.status === "Submitted" ||
      submission.status === "Late"
  ).length;

  // Examination statistics
  const upcomingExaminations = examinations.filter(
    (exam) => exam.status === "Upcoming"
  ).length;

  const ongoingExaminations = examinations.filter(
    (exam) => exam.status === "Ongoing"
  ).length;

  const completedExaminations = examinations.filter(
    (exam) => exam.status === "Completed"
  ).length;

  // Normalize subject performance for PerformanceChart
  const chartData = subjectPerformance.map((record) => ({
    subject: record.subject,
    totalMarks: Number(record.avgScore)
  }));

  // Recent examinations
  const recentExaminations = [...examinations]
    .filter((exam) => exam.examDate)
    .sort(
      (a, b) => new Date(b.examDate) - new Date(a.examDate)
    )
    .slice(0, 5);

  const formatDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC"
    });
  };

  const styles = {
    main: {
      flex: 1,
      padding: "24px",
      backgroundColor: "#f8fafc",
      overflowY: "auto",
      color: "#1e293b"
    },
    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
      gap: "18px",
      marginBottom: "25px"
    },
    section: {
      background: "#ffffff",
      border: "1px solid #e2e8f0",
      borderRadius: "10px",
      padding: "22px",
      marginTop: "22px",
      overflowX: "auto"
    },
    table: {
      width: "100%",
      minWidth: "650px",
      borderCollapse: "collapse"
    },
    th: {
      textAlign: "left",
      padding: "13px",
      background: "#f1f5f9",
      fontSize: "13px"
    },
    td: {
      padding: "13px",
      borderBottom: "1px solid #e2e8f0",
      fontSize: "14px"
    },
    error: {
      color: "#dc2626",
      marginTop: "15px"
    },
    button: {
      padding: "10px 16px",
      background: "#2563eb",
      color: "#fff",
      border: "none",
      borderRadius: "6px",
      cursor: "pointer"
    },
    status: {
      display: "inline-block",
      padding: "5px 9px",
      borderRadius: "5px",
      fontSize: "12px",
      fontWeight: "bold"
    }
  };

  if (loading) {
    return (
      <main style={styles.main}>
        <h2>Dashboard Overview</h2>
        <p>Loading dashboard data...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main style={styles.main}>
        <h2>Dashboard Overview</h2>
        <p style={styles.error}>{error}</p>
        <button style={styles.button} onClick={fetchDashboardData}>
          Retry
        </button>
      </main>
    );
  }

  return (
    <main style={styles.main}>
      <h2 style={{ marginBottom: "8px" }}>
        Admin Dashboard
      </h2>

      <p style={{ color: "#64748b", marginBottom: "25px" }}>
        Overview of department-wide academic performance and activities.
      </p>

      {/* Main Statistics */}
      <div style={styles.statsGrid}>
        <StatCard
          title="Total Students"
          value={totalStudents}
          change="Registered students"
        />

        <StatCard
          title="Average CGPA"
          value={averageCGPA}
          change="Out of 10.00"
        />

        <StatCard
          title="Average Attendance"
          value={averageAttendance}
          change="Weighted attendance"
        />

        <StatCard
          title="Students At Risk"
          value={atRiskStudents}
          change="CGPA below 6.00"
        />

        <StatCard
          title="Low Attendance"
          value={lowAttendanceStudents}
          change="Below 75% overall"
        />

        <StatCard
          title="Total Assignments"
          value={totalAssignments}
          change="Created assignments"
        />

        <StatCard
          title="Pending Submissions"
          value={pendingSubmissions}
          change={`${submittedSubmissions} submitted or late`}
        />

        <StatCard
          title="Upcoming Exams"
          value={upcomingExaminations}
          change={`${ongoingExaminations} ongoing`}
        />
      </div>

      {/* Examination Summary */}
      <section style={styles.section}>
        <h3>Examination Overview</h3>

        <div style={styles.statsGrid}>
          <StatCard
            title="Total Examinations"
            value={examinations.length}
            change="All scheduled examinations"
          />

          <StatCard
            title="Upcoming"
            value={upcomingExaminations}
            change="Scheduled"
          />

          <StatCard
            title="Ongoing"
            value={ongoingExaminations}
            change="Currently active"
          />

          <StatCard
            title="Completed"
            value={completedExaminations}
            change="Finished examinations"
          />
        </div>
      </section>

      {/* Subject Performance */}
      <section style={styles.section}>
        <h3>Subject-wise Performance Overview</h3>

        {chartData.length > 0 ? (
          <PerformanceChart data={chartData} />
        ) : (
          <p>No subject performance data available.</p>
        )}
      </section>

      {/* Recent Examinations */}
      <section style={styles.section}>
        <h3>Examination Schedule</h3>

        {recentExaminations.length === 0 ? (
          <p>No examination schedules available.</p>
        ) : (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Examination</th>
                <th style={styles.th}>Subject</th>
                <th style={styles.th}>Date</th>
                <th style={styles.th}>Type</th>
                <th style={styles.th}>Status</th>
              </tr>
            </thead>

            <tbody>
              {recentExaminations.map((exam) => (
                <tr key={exam._id}>
                  <td style={styles.td}>{exam.title || "N/A"}</td>
                  <td style={styles.td}>{exam.subject || "N/A"}</td>
                  <td style={styles.td}>{formatDate(exam.examDate)}</td>
                  <td style={styles.td}>{exam.examType || "N/A"}</td>
                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.status,
                        background:
                          exam.status === "Completed"
                            ? "#dcfce7"
                            : exam.status === "Ongoing"
                              ? "#dbeafe"
                              : "#fef3c7",
                        color:
                          exam.status === "Completed"
                            ? "#15803d"
                            : exam.status === "Ongoing"
                              ? "#1d4ed8"
                              : "#b45309"
                      }}
                    >
                      {exam.status || "Not specified"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
  );
}
