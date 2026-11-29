
import React from "react";
import {
  Routes,
  Route,
  Navigate,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "./context/AuthContext";

import Sidebar from "./components/Sidebar";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import StudentProfile from "./pages/StudentProfile";
import Performance from "./pages/Performance";
import Attendance from "./pages/Attendance";
import Assignments from "./pages/Assignments";
import Examinations from "./pages/Examinations";
import Goals from "./pages/Goals";
import Reports from "./pages/Reports";
import StudentPasswordManagement from "./pages/StudentPasswordManagement";

// Authentication and role protection
function ProtectedRoute({ allowedRoles }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <Navigate
        to={user.role === "admin" ? "/admin" : "/dashboard"}
        replace
      />
    );
  }

  return <Outlet />;
}

// Application layout
function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div style={styles.app}>
      <header style={styles.header}>
        <h2 style={styles.logo}>
          Student Performance Management
        </h2>

        <div style={styles.headerRight}>
          <span style={styles.userName}>
            {user?.role === "admin"
              ? "Administrator"
              : user?.name || "Student"}
          </span>

          <button
            onClick={handleLogout}
            style={styles.logoutButton}
          >
            Logout
          </button>
        </div>
      </header>

      <div style={styles.body}>
        <Sidebar />
        <main style={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />

      {/* Shared pages: accessible to both roles */}
      <Route
        element={
          <ProtectedRoute allowedRoles={["admin", "student"]} />
        }
      >
        <Route element={<AppLayout />}>
          <Route path="/performance" element={<Performance />} />
          <Route path="/assignments" element={<Assignments />} />
          <Route path="/examinations" element={<Examinations />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/reports" element={<Reports />} />
        </Route>
      </Route>

      {/* Administrator-only pages */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route element={<AppLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />

          <Route
            path="/admin/student-passwords"
            element={<StudentPasswordManagement />}
          />
        </Route>
      </Route>

      {/* Student-only pages */}
      <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<StudentProfile />} />
          <Route path="/attendance" element={<Attendance />} />
        </Route>
      </Route>

      {/* Default routes */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

const styles = {
  app: {
    minHeight: "100vh",
    background: "#f8fafc",
  },
  header: {
    height: "70px",
    background: "#1e293b",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 28px",
    boxSizing: "border-box",
  },
  logo: {
    fontSize: "20px",
    margin: 0,
  },
  headerRight: {
    display: "flex",
    alignItems: "center",
    gap: "18px",
  },
  userName: {
    fontSize: "14px",
  },
  logoutButton: {
    padding: "9px 17px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer",
  },
  body: {
    display: "flex",
    minHeight: "calc(100vh - 70px)",
  },
  content: {
    flex: 1,
    minWidth: 0,
    overflowX: "auto",
  },
};
