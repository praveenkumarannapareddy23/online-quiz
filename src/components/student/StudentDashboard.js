// src/components/student/StudentDashboard.js
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import "./StudentDashboard.css";
import ProfileSection from "./ProfileSection";
import UpcomingQuizzes from "./UpcomingQuizzes";
import CompletedQuizzes from "./CompletedQuizzes";
import StudentResults from "./StudentResults";

// Accept student, onLogout, and onStartQuiz as props
const StudentDashboard = ({ student, onLogout, onStartQuiz }) => {
  const [activeTab, setActiveTab] = useState("upcoming");
  const [upcomingQuizzes, setUpcomingQuizzes] = useState([]);
  const [completedQuizzes, setCompletedQuizzes] = useState([]);
  const [results, setResults] = useState([]);

  // Fetch functions
  const fetchUpcoming = async () => {
    try {
      const res = await api.get("/student/upcoming");
      setUpcomingQuizzes(res.data);
    } catch (err) {
      console.error("Failed to load upcoming quizzes", err);
    }
  };

  const fetchCompleted = async () => {
    try {
      const res = await api.get("/student/completed");
      setCompletedQuizzes(res.data);
    } catch (err) {
      console.error("Failed to load completed quizzes", err);
    }
  };

  const fetchResults = async () => {
    try {
      const res = await api.get("/student/results");
      setResults(res.data);
    } catch (err) {
      console.error("Failed to load results", err);
    }
  };

  // Logout handler
  const handleLogout = () => {
    onLogout();
  };

  useEffect(() => {
    // Fetch data for the active tab when it changes
    if (activeTab === "upcoming") fetchUpcoming();
    if (activeTab === "completed") fetchCompleted();
    if (activeTab === "results") fetchResults();
  }, [activeTab]);

  // The student prop from App.js might be null initially
  if (!student) return <div>Loading...</div>;

  return (
    <div className="student-dashboard">
      <header className="student-dashboard-header">
        <h2>🎓 Student Dashboard</h2>
        <div className="student-info">
          <span>Welcome, {student.name}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <div className="dashboard-tabs">
        <button
          className={activeTab === "profile" ? "tab-active" : "tab"}
          onClick={() => setActiveTab("profile")}
        >
          Profile
        </button>
        <button
          className={activeTab === "upcoming" ? "tab-active" : "tab"}
          onClick={() => setActiveTab("upcoming")}
        >
          Upcoming Quizzes
        </button>
        <button
          className={activeTab === "completed" ? "tab-active" : "tab"}
          onClick={() => setActiveTab("completed")}
        >
          Completed Quizzes
        </button>
        <button
          className={activeTab === "results" ? "tab-active" : "tab"}
          onClick={() => setActiveTab("results")}
        >
          Results
        </button>
      </div>

      <div className="student-dashboard-content">
        {activeTab === "profile" && (
          <ProfileSection student={student} onProfileUpdate={() => {}} />
        )}
        {activeTab === "upcoming" && (
          <UpcomingQuizzes
            quizzes={upcomingQuizzes}
            onStartQuiz={onStartQuiz}
          />
        )}
        {activeTab === "completed" && (
          <CompletedQuizzes quizzes={completedQuizzes} />
        )}
        {activeTab === "results" && <StudentResults results={results} />}
      </div>
    </div>
  );
};

export default StudentDashboard;
