import React, { useState, useEffect } from "react";
import api from "../../services/api"; // Axios instance with JWT header
import {
  fetchBranches,
  fetchSemesters,
  fetchSections,
} from "../../services/adminService";
import "./QuizScheduler.css";

const QuizScheduler = ({ teacher }) => {
  const [quizzes, setQuizzes] = useState([]);
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [sections, setSections] = useState([]);

  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [quizSchedules, setQuizSchedules] = useState([]);
  const [branchId, setBranchId] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [selectedSections, setSelectedSections] = useState([]);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  // 🧩 Load quizzes and dropdown data on mount
  useEffect(() => {
  const token = sessionStorage.getItem("token");
  if (!teacher) {
    setMessage("⚠️ Please login first");
    setLoading(false);
    return;
  }
  fetchInitialData();
}, [teacher]);


  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [quizRes, branchRes, semRes, secRes] = await Promise.allSettled([
        api.get("/quizzes/my-quizzes"),
        fetchBranches(),
        fetchSemesters(),
        fetchSections(),
      ]);

      // ✅ Load quizzes
      if (quizRes.status === "fulfilled") {
        const data = quizRes.value.data.quizzes || quizRes.value.data || [];
        setQuizzes(data);
        console.log("✅ Loaded quizzes:", data);
      } else {
        console.error("❌ Error fetching quizzes:", quizRes.reason);
        setQuizzes([]);
      }

      if (branchRes.status === "fulfilled") setBranches(branchRes.value.data || []);
      if (semRes.status === "fulfilled") setSemesters(semRes.value.data || []);
      if (secRes.status === "fulfilled") setSections(secRes.value.data || []);
    } catch (err) {
      console.error("❌ Error fetching data:", err);
      setMessage("Failed to fetch initial data");
    } finally {
      setLoading(false);
    }
  };

  // 🧩 Load schedules for selected quiz
  const fetchSchedulesForQuiz = async (quizId) => {
    if (!quizId) return;
    try {
      const res = await api.get(`/quizzes/${quizId}/schedules`);
      if (res.data.success) {
        setQuizSchedules(res.data.schedules || []);
      } else {
        setQuizSchedules([]);
      }
    } catch (err) {
      console.error("❌ Error fetching schedules:", err);
      setQuizSchedules([]);
    }
  };

  // 🧩 When quiz selection changes → load schedules
  useEffect(() => {
    if (selectedQuiz?.quizId) {
      fetchSchedulesForQuiz(selectedQuiz.quizId);
    } else {
      setQuizSchedules([]);
    }
  }, [selectedQuiz]);

  // 🧩 Schedule quiz handler
  const handleSchedule = async () => {
    if (!selectedQuiz) return alert("Select a quiz first");
    if (!branchId || !semesterId || selectedSections.length === 0)
      return alert("Select branch, semester, and at least one section");
    if (!startTime || !endTime) return alert("Set start and end times");

    const start = new Date(startTime);
    const end = new Date(endTime);
    if (start < new Date()) return alert("Start time cannot be in the past");
    if (end <= start) return alert("End time must be after start time");

    const durationMinutes = (end - start) / (1000 * 60);
    if (durationMinutes !== selectedQuiz.duration)
      return alert(
        `⏱️ Time difference must equal quiz duration (${selectedQuiz.duration} mins)`
      );

    try {
      const payload = {
        branchId: Number(branchId),
        semesterId: Number(semesterId),
        sectionIds: selectedSections.map(Number),
        startTime,
        endTime,
      };

      console.log("📤 Sending schedule request:", payload);
      const response = await api.put(`/quizzes/schedule/${selectedQuiz.quizId}`, payload);

      if (response.data.success) {
        setMessage("✅ Quiz scheduled successfully!");
        fetchSchedulesForQuiz(selectedQuiz.quizId); // refresh schedules
        // Reset only time/section selections for better UX
        setSelectedSections([]);
        setStartTime("");
        setEndTime("");
      } else {
        setMessage(response.data.message || "❌ Failed to schedule quiz");
      }
    } catch (err) {
      console.error("❌ Error scheduling quiz:", err);
      setMessage(`❌ ${err.response?.data?.message || err.message}`);
    }
  };

  if (loading) return <p>Loading quiz data...</p>;

  return (
    <div className="quiz-scheduler">
      <h3>🗓️ Schedule Quiz</h3>
      {message && <div className="message">{message}</div>}

      {/* ---------------- Quiz Selector ---------------- */}
      <label>Quiz:</label>
      <select
        value={selectedQuiz?.quizId || ""}
        onChange={(e) => {
          const quiz = quizzes.find((q) => q.quizId === Number(e.target.value));
          setSelectedQuiz(quiz || null);
        }}
      >
        <option value="">-- Select Quiz --</option>
        {quizzes.length > 0 ? (
          quizzes.map((quiz) => (
            <option key={quiz.quizId} value={quiz.quizId}>
              {quiz.title} ({quiz.duration} min)
            </option>
          ))
        ) : (
          <option disabled>No quizzes available</option>
        )}
      </select>

      {/* ---------------- Branch, Semester, Section ---------------- */}
      <label>Branch:</label>
      <select
        value={branchId}
        onChange={(e) => {
          setBranchId(e.target.value);
          setSemesterId("");
          setSelectedSections([]);
        }}
      >
        <option value="">-- Select Branch --</option>
        {branches.map((b) => (
          <option key={b.branchId} value={b.branchId}>
            {b.branchName}
          </option>
        ))}
      </select>

      <label>Semester:</label>
      <select
        value={semesterId}
        onChange={(e) => {
          setSemesterId(e.target.value);
          setSelectedSections([]);
        }}
      >
        <option value="">-- Select Semester --</option>
        {semesters
          .filter((s) => String(s.branch?.branchId) === String(branchId))
          .map((s) => (
            <option key={s.semesterId} value={s.semesterId}>
              {s.semesterName}
            </option>
          ))}
      </select>

      <label>Sections:</label>
      <select
        multiple
        value={selectedSections}
        onChange={(e) =>
          setSelectedSections(Array.from(e.target.selectedOptions, (opt) => opt.value))
        }
      >
        {sections
          .filter((sec) => String(sec.semester?.semesterId) === String(semesterId))
          .map((sec) => (
            <option key={sec.sectionId} value={sec.sectionId}>
              {sec.sectionName}
            </option>
          ))}
      </select>

      {/* ---------------- Start & End Time ---------------- */}
      <label>Start Time:</label>
      <input
        type="datetime-local"
        value={startTime}
        onChange={(e) => setStartTime(e.target.value)}
      />

      <label>End Time:</label>
      <input
        type="datetime-local"
        value={endTime}
        onChange={(e) => setEndTime(e.target.value)}
      />

      <button className="save-btn" onClick={handleSchedule}>
        Schedule Quiz
      </button>

      {/* ---------------- Existing Schedules ---------------- */}
      {selectedQuiz && (
        <div className="schedule-list">
          <h4>Existing Schedules for {selectedQuiz.title}</h4>
          {quizSchedules.length > 0 ? (
            quizSchedules.map((s) => (
              <div key={s.scheduleId} className="schedule-card">
                <p>
                  📚 {s.branch.branchName} — {s.semester.semesterName} —{" "}
                  {s.section.sectionName}
                </p>
                <p>
                  🕒 {new Date(s.startTime).toLocaleString()} →{" "}
                  {new Date(s.endTime).toLocaleString()}
                </p>
              </div>
            ))
          ) : (
            <p>No schedules found for this quiz</p>
          )}
        </div>
      )}
    </div>
  );
};

export default QuizScheduler;
