import React, { useState, useEffect } from "react";
// src/App.js
import Login from "./components/auth/Login";
import AdminDashboard from "./components/admin/AdminDashboard";
import TeacherLogin from "./components/auth/TeacherLogin";
import TeacherDashboard from "./components/teacher/TeacherDashboard";
import StudentLogin from "./components/auth/StudentLogin";
import StudentDashboard from "./components/student/StudentDashboard";
import QuizPage from "./components/student/QuizPage"; // Make sure this path is correct

import "./App.css";

function App() {
  const [admin, setAdmin] = useState(null);
  const [teacher, setTeacher] = useState(null);
  const [student, setStudent] = useState(null);
  const [loginType, setLoginType] = useState("admin");

  // --- NEW STATE TO MANAGE THE ACTIVE QUIZ ---
  const [activeQuizId, setActiveQuizId] = useState(null);

  useEffect(() => {
    const safeParse = (key) => {
      const item = sessionStorage.getItem(key);
      if (item && item !== "undefined") {
        try {
          return JSON.parse(item);
        } catch (e) {
          console.error(`Corrupt sessionStorage item for key: ${key}`, e);
          sessionStorage.removeItem(key);
          return null;
        }
      }
      return null;
    };

    const adminData = safeParse("admin");
    const teacherData = safeParse("teacher");
    const studentData = safeParse("student");

    if (adminData) {
      setAdmin(adminData);
    } else if (teacherData) {
      setTeacher(teacherData);
    } else if (studentData) {
      setStudent(studentData);
    }
  }, []);

  // --- NEW FUNCTION TO START A QUIZ ---
  // This function will be passed down to the dashboard.
  const handleStartQuiz = (quizId) => {
    setActiveQuizId(quizId);
  };

  // --- NEW FUNCTION TO END A QUIZ ---
  // This will be passed to the QuizPage to return to the dashboard.
  const handleQuizSubmit = () => {
    setActiveQuizId(null);
  };

  // Your existing login/logout handlers
  const handleAdminLogin = (adminData) => setAdmin(adminData);
  const handleTeacherLogin = (teacherData) => setTeacher(teacherData);
  const handleStudentLogin = (studentData) => setStudent(studentData);
  const handleAdminLogout = () => setAdmin(null);
  const handleTeacherLogout = () => {
    setTeacher(null);
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("teacher");
  };

  const handleStudentLogout = () => {
    setStudent(null);
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("student");
    setActiveQuizId(null); // Also clear active quiz on logout
  };

  if (admin) {
    return <AdminDashboard admin={admin} onLogout={handleAdminLogout} />;
  }

  if (teacher) {
    return (
      <TeacherDashboard teacher={teacher} onLogout={handleTeacherLogout} />
    );
  }

  // --- MODIFIED LOGIC FOR STUDENT VIEW ---
  if (student) {
    // If a quiz is active, show the QuizPage instead of the dashboard
    if (activeQuizId) {
      return <QuizPage quizId={activeQuizId} onQuizSubmit={handleQuizSubmit} />;
    }
    // Otherwise, show the StudentDashboard as usual
    return (
      <StudentDashboard
        student={student}
        onLogout={handleStudentLogout}
        onStartQuiz={handleStartQuiz} // Pass the "start quiz" handler down
      />
    );
  }

  return (
    <div className="App">
      <div className="login-selector">
        <button
          className={loginType === "admin" ? "active" : ""}
          onClick={() => setLoginType("admin")}
        >
          Admin Login
        </button>
        <button
          className={loginType === "teacher" ? "active" : ""}
          onClick={() => setLoginType("teacher")}
        >
          Teacher Login
        </button>
        <button
          className={loginType === "student" ? "active" : ""}
          onClick={() => setLoginType("student")}
        >
          Student Login
        </button>
      </div>
      {loginType === "admin" && <Login onLogin={handleAdminLogin} />}
      {loginType === "teacher" && <TeacherLogin onLogin={handleTeacherLogin} />}
      {loginType === "student" && <StudentLogin onLogin={handleStudentLogin} />}
    </div>
  );
}

export default App;
