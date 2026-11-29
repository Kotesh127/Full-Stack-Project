
import { useCallback, useEffect, useState } from "react";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Attendance() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const endpoint = isAdmin
        ? "/attendance"
        : `/attendance/${user.id}`;

      const response = await API.get(endpoint);
      const data = response.data?.data;

      if (isAdmin) {
        // Admin endpoint returns an array directly.
        setRecords(Array.isArray(data) ? data : []);
        setSummary(null);
      } else {
        // Student endpoint returns an object containing subjectRecords.
        setRecords(
          Array.isArray(data?.subjectRecords)
            ? data.subjectRecords
            : []
        );

        setSummary(data || null);
      }
    } catch (err) {
      console.error("Attendance loading error:", err);

      setRecords([]);
      setSummary(null);

      setError(
        err.response?.data?.message ||
          "Unable to load attendance records."
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin, user?.id]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const totalClasses = summary
    ? Number(summary.totalClasses) || 0
    : records.reduce(
        (sum, record) => sum + (Number(record.totalClasses) || 0),
        0
      );

  const classesAttended = summary
    ? Number(summary.classesAttended) || 0
    : records.reduce(
        (sum, record) => sum + (Number(record.classesAttended) || 0),
        0
      );

  const classesAbsent = summary
    ? Number(summary.classesAbsent) || 0
    : records.reduce(
        (sum, record) => sum + (Number(record.classesAbsent) || 0),
        0
      );

  const averageAttendance = summary
    ? Number(summary.attendancePercentage) || 0
    : totalClasses > 0
      ? (classesAttended / totalClasses) * 100
      : 0;

  const formatPercentage = (value) =>
    `${(Number(value) || 0).toFixed(1)}%`;

  const getStatus = (record) => {
    const percentage = Number(record.attendancePercentage) || 0;

    if (percentage < 75) return "Low";
    if (percentage < 85) return "Average";
    return "Good";
  };

  if (loading) {
    return (
      <div className="attendance-page">
        <p>Loading attendance records...</p>
      </div>
    );
  }

  return (
    <div className="attendance-page">
      <div className="attendance-header">
        <div>
          <h1>
            {isAdmin ? "Attendance Management" : "My Attendance"}
          </h1>
          <p>
            {isAdmin
              ? "Review attendance records across all students."
              : "Monitor your subject-wise attendance."}
          </p>
        </div>

        <button type="button" onClick={fetchAttendance}>
          Refresh
        </button>
      </div>

      {error && (
        <div className="attendance-error">
          <p>{error}</p>
          <button type="button" onClick={fetchAttendance}>
            Retry
          </button>
        </div>
      )}

      {!error && (
        <>
          <div className="attendance-stats">
            <div className="attendance-stat-card">
              <span>{isAdmin ? "Attendance Records" : "Subjects"}</span>
              <strong>{records.length}</strong>
            </div>

            <div className="attendance-stat-card">
              <span>Average Attendance</span>
              <strong>{formatPercentage(averageAttendance)}</strong>
            </div>

            <div className="attendance-stat-card">
              <span>Total Classes</span>
              <strong>{totalClasses}</strong>
            </div>

            <div className="attendance-stat-card">
              <span>Classes Attended</span>
              <strong>{classesAttended}</strong>
            </div>

            <div className="attendance-stat-card">
              <span>Classes Absent</span>
              <strong>{classesAbsent}</strong>
            </div>
          </div>

          <section className="attendance-table-section">
            <h2>
              {isAdmin
                ? "Student Attendance Records"
                : "Subject-wise Attendance"}
            </h2>

            {records.length === 0 ? (
              <p className="attendance-empty">
                No attendance records are available.
              </p>
            ) : (
              <div className="attendance-table-wrapper">
                <table className="attendance-table">
                  <thead>
                    <tr>
                      {isAdmin && <th>Roll Number</th>}
                      {isAdmin && <th>Student</th>}
                      <th>Subject</th>
                      <th>Total Classes</th>
                      <th>Attended</th>
                      <th>Absent</th>
                      <th>Attendance</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {records.map((record, index) => {
                      const status = getStatus(record);

                      return (
                        <tr key={record._id || index}>
                          {isAdmin && (
                            <td>{record.rollNumber || "N/A"}</td>
                          )}

                          {isAdmin && (
                            <td>
                              {record.student?.name ||
                                record.studentName ||
                                "N/A"}
                            </td>
                          )}

                          <td>{record.subject || "N/A"}</td>
                          <td>{record.totalClasses ?? 0}</td>
                          <td>{record.classesAttended ?? 0}</td>
                          <td>{record.classesAbsent ?? 0}</td>
                          <td>
                            {formatPercentage(
                              record.attendancePercentage
                            )}
                          </td>
                          <td>
                            <span
                              className={`attendance-status ${status.toLowerCase()}`}
                            >
                              {status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
