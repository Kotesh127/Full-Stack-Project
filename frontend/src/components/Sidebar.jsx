
import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Sidebar() {
  const { user } = useAuth();

  const isAdmin = user?.role === "admin";

  const adminLinks = [
    { label: "Dashboard", path: "/admin" },
    { label: "Student Passwords", path: "/admin/student-passwords" },
    { label: "Performance", path: "/performance" },
    { label: "Assignments", path: "/assignments" },
    { label: "Examinations", path: "/examinations" },
    { label: "Goals", path: "/goals" },
    { label: "Reports", path: "/reports" }
  ];

  const studentLinks = [
    { label: "Dashboard", path: "/dashboard" },
    { label: "Student Profile", path: "/profile" },
    { label: "Performance", path: "/performance" },
    { label: "Attendance", path: "/attendance" },
    { label: "Assignments", path: "/assignments" },
    { label: "Examinations", path: "/examinations" },
    { label: "Goals", path: "/goals" },
    { label: "Reports", path: "/reports" }
  ];

  const links = isAdmin ? adminLinks : studentLinks;

  return (
    <aside style={styles.sidebar}>
      <h3 style={styles.heading}>
        {isAdmin ? "Admin Portal" : "Student Portal"}
      </h3>

      <nav style={styles.navigation}>
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end
            style={({ isActive }) => ({
              ...styles.link,
              ...(isActive ? styles.activeLink : {})
            })}
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: "240px",
    minWidth: "240px",
    minHeight: "calc(100vh - 70px)",
    background: "#0f172a",
    padding: "22px 15px",
    boxSizing: "border-box"
  },
  heading: {
    color: "#ffffff",
    fontSize: "20px",
    margin: "0 0 24px"
  },
  navigation: {
    display: "flex",
    flexDirection: "column",
    gap: "8px"
  },
  link: {
    display: "block",
    padding: "12px 14px",
    borderRadius: "8px",
    color: "#e2e8f0",
    textDecoration: "none",
    fontSize: "14px",
    transition: "background 0.2s"
  },
  activeLink: {
    background: "#2563eb",
    color: "#ffffff",
    fontWeight: "600"
  }
};
