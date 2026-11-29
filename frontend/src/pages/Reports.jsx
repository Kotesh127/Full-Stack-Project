
import { useCallback, useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

const getPayload = (response) =>
  response?.data?.data ?? response?.data ?? {};

const formatDate = (date) => {
  if (!date) return "Not set";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not set";

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

const formatNumber = (value, digits = 1) => {
  const number = Number(value);
  return Number.isFinite(number) ? number.toFixed(digits) : "0";
};

function StatCard({ title, value, subtitle }) {
  return (
    <div className="report-stat-card">
      <p className="report-stat-title">{title}</p>
      <h2 className="report-stat-value">{value}</h2>
      {subtitle && <p className="report-stat-subtitle">{subtitle}</p>}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="report-section">
      <h2 className="report-section-title">{title}</h2>
      {children}
    </section>
  );
}

function EmptyState({ message }) {
  return <p className="report-empty">{message}</p>;
}

function AdminReports({ summary, reports }) {
  const stats = [
    {
      title: "Total Students",
      value: summary.totalStudents ?? 0,
      subtitle: "Registered students",
    },
    {
      title: "Average CGPA",
      value: formatNumber(summary.averageCGPA, 2),
      subtitle: "Overall academic performance",
    },
    {
      title: "Average Attendance",
      value: `${formatNumber(summary.averageAttendance)}%`,
      subtitle: "Across all students",
    },
    {
      title: "Low Attendance",
      value: summary.lowAttendanceCount ?? 0,
      subtitle: "Students requiring attention",
    },
    {
      title: "Total Assignments",
      value: summary.totalAssignments ?? 0,
      subtitle: "Available assignments",
    },
    {
      title: "Pending Assignments",
      value: summary.pendingAssignments ?? 0,
      subtitle: "Pending submissions",
    },
  ];

  return (
    <div className="reports-content">
      <div className="reports-heading">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Institution-wide academic performance overview.</p>
        </div>
      </div>

      <div className="report-stats-grid">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <Section title="Available Reports">
        {reports.length === 0 ? (
          <EmptyState message="No reports are currently available." />
        ) : (
          <div className="report-list">
            {reports.map((report, index) => (
              <div
                className="report-list-item"
                key={report._id || report.id || report.title || index}
              >
                <div>
                  <h3>{report.title || report.name || `Report ${index + 1}`}</h3>
                  <p>
                    {report.description || "Academic performance report"}
                  </p>
                </div>
                <span className="report-type">
                  {report.type || "Academic"}
                </span>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}

function StudentReports({ report }) {
  const student = report.student || {};
  const attendance = report.attendance || {};
  const performance = report.performance || {};
  const assignments = report.assignments || {};
  const goals = report.goals || {};

  const subjects = performance.subjects || [];
  const assignmentRecords = assignments.records || [];
  const goalRecords = goals.records || [];

  return (
    <div className="reports-content">
      <div className="reports-heading">
        <div>
          <h1>My Academic Reports</h1>
          <p>Your personal academic progress and performance summary.</p>
        </div>
      </div>

      <Section title="Student Information">
        <div className="report-profile-grid">
          <div>
            <span>Name</span>
            <strong>{student.name || "Not available"}</strong>
          </div>
          <div>
            <span>Roll Number</span>
            <strong>{student.rollNumber || "Not available"}</strong>
          </div>
          <div>
            <span>Department</span>
            <strong>{student.department || "Not available"}</strong>
          </div>
          <div>
            <span>Semester</span>
            <strong>{student.semester || "Not available"}</strong>
          </div>
          <div>
            <span>Academic Status</span>
            <strong>{student.status || "Not available"}</strong>
          </div>
        </div>
      </Section>

      <Section title="Academic Overview">
        <div className="report-stats-grid">
          <StatCard
            title="Current CGPA"
            value={formatNumber(student.cgpa, 2)}
            subtitle="Cumulative grade point average"
          />
          <StatCard
            title="Attendance"
            value={`${formatNumber(attendance.attendancePercentage)}%`}
            subtitle={`${attendance.classesAttended ?? 0} classes attended`}
          />
          <StatCard
            title="Average Marks"
            value={formatNumber(performance.averageMarks)}
            subtitle={`${performance.subjectCount ?? subjects.length} subjects`}
          />
          <StatCard
            title="Assignments"
            value={assignments.total ?? 0}
            subtitle={`${assignments.submitted ?? 0} submitted`}
          />
          <StatCard
            title="Pending Assignments"
            value={assignments.pending ?? 0}
            subtitle={`${assignments.late ?? 0} late submissions`}
          />
          <StatCard
            title="Goals Completed"
            value={`${goals.completed ?? 0}/${goals.total ?? 0}`}
            subtitle={`${formatNumber(goals.averageProgress)}% average progress`}
          />
        </div>
      </Section>

      <Section title="Attendance Details">
        <div className="report-detail-grid">
          <div>
            <span>Total Classes</span>
            <strong>{attendance.totalClasses ?? 0}</strong>
          </div>
          <div>
            <span>Classes Attended</span>
            <strong>{attendance.classesAttended ?? 0}</strong>
          </div>
          <div>
            <span>Classes Absent</span>
            <strong>{attendance.classesAbsent ?? 0}</strong>
          </div>
          <div>
            <span>Attendance Percentage</span>
            <strong>{formatNumber(attendance.attendancePercentage)}%</strong>
          </div>
        </div>
      </Section>

      <Section title="Subject-wise Performance">
        {subjects.length === 0 ? (
          <EmptyState message="No subject performance records found." />
        ) : (
          <div className="report-table-wrapper">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Internal Marks</th>
                  <th>External Marks</th>
                  <th>Total Marks</th>
                  <th>Grade</th>
                </tr>
              </thead>
              <tbody>
                {subjects.map((subject, index) => (
                  <tr key={subject._id || subject.subject || index}>
                    <td>{subject.subject || "N/A"}</td>
                    <td>{subject.internalMarks ?? 0}</td>
                    <td>{subject.externalMarks ?? 0}</td>
                    <td>{subject.totalMarks ?? 0}</td>
                    <td>{subject.grade || "N/A"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section title="Assignment Report">
        {assignmentRecords.length === 0 ? (
          <EmptyState message="No assignment records found." />
        ) : (
          <div className="report-table-wrapper">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Assignment</th>
                  <th>Subject</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Marks</th>
                </tr>
              </thead>
              <tbody>
                {assignmentRecords.map((item, index) => (
                  <tr key={item._id || item.assignmentTitle || index}>
                    <td>{item.assignmentTitle || "Untitled"}</td>
                    <td>{item.subject || "N/A"}</td>
                    <td>{formatDate(item.dueDate)}</td>
                    <td>
                      <span className="report-status">
                        {item.status || "Pending"}
                      </span>
                    </td>
                    <td>
                      {item.marksObtained ?? "-"} / {item.totalMarks ?? "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section title="Personal Goals">
        {goalRecords.length === 0 ? (
          <EmptyState message="No personal goals found." />
        ) : (
          <div className="report-list">
            {goalRecords.map((goal, index) => (
              <div
                className="report-list-item report-goal-item"
                key={goal._id || goal.title || index}
              >
                <div className="report-goal-info">
                  <h3>{goal.title || "Untitled goal"}</h3>
                  <p>
                    Deadline: {formatDate(goal.deadline || goal.targetDate)}
                  </p>
                  <div className="report-progress-track">
                    <div
                      className="report-progress-fill"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, Number(goal.progress) || 0)
                        )}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="report-goal-progress">
                  <strong>{formatNumber(goal.progress, 0)}%</strong>
                  <span>{goal.status || "In Progress"}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>
    </div>
  );
}

export default function Reports() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [adminData, setAdminData] = useState({
    summary: {},
    reports: [],
  });
  const [studentReport, setStudentReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReports = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      if (isAdmin) {
        const [reportsResponse, summaryResponse] = await Promise.all([
          API.get("/reports"),
          API.get("/reports/summary"),
        ]);

        const reportsPayload = getPayload(reportsResponse);
        const summaryPayload = getPayload(summaryResponse);

        setAdminData({
          reports: Array.isArray(reportsPayload)
            ? reportsPayload
            : reportsPayload.reports || [],
          summary: summaryPayload.summary || summaryPayload,
        });
      } else {
        const response = await API.get("/reports/student/me");
        setStudentReport(getPayload(response));
      }
    } catch (err) {
      console.error("Failed to load reports:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load reports. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  if (loading) {
    return (
      <div className="reports-page">
        <p className="report-message">Loading reports...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="reports-page">
        <div className="report-error">
          <p>{error}</p>
          <button onClick={fetchReports} type="button">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="reports-page">
      {isAdmin ? (
        <AdminReports
          summary={adminData.summary}
          reports={adminData.reports}
        />
      ) : studentReport ? (
        <StudentReports report={studentReport} />
      ) : (
        <p className="report-message">No report data available.</p>
      )}
    </div>
  );
}
