
import React from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="navbar">
      <h2>Student Performance Management</h2>

      <div className="navbar-right">
        <span>{user?.name || "Student"}</span>

        <button onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
}
