// src/components/student/QuizPage.js
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import "./QuizPage.css";

// Accept quizId and onQuizSubmit from props
const QuizPage = ({ quizId, onQuizSubmit }) => {
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (quizId) {
      fetchQuizQuestions();
    }
  }, [quizId]);

  const fetchQuizQuestions = async () => {
    try {
      const res = await api.get(`/student/${quizId}`);
      setQuiz(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to load quiz:", err.response?.data);
      setError(err.response?.data?.message || "Failed to load quiz.");
      setLoading(false);
    }
  };

  const handleChange = (questionId, value) => {
    setAnswers({ ...answers, [questionId]: value });
  };

  const handleSubmit = async () => {
    if (quiz.questions.length !== Object.keys(answers).length) {
      alert("Please answer all questions before submitting.");
      return;
    }
    try {
      const payload = Object.entries(answers).map(([qId, ans]) => ({
        questionId: Number(qId),
        answer: ans,
      }));
      console.log("Submitting payload:", payload);
      await api.post(`/student/submit/${quizId}`, payload);
      alert("Quiz submitted successfully!");

      // Call the function from App.js to return to the dashboard
      onQuizSubmit();
    } catch (err) {
      console.error("Error submitting quiz:", err.response?.data);
      alert(err.response?.data?.message || "Error submitting quiz!");
    }
  };

  if (loading) return <p>Loading quiz...</p>;
  if (error) return <p className="error">{error}</p>;
  if (!quiz || !quiz.questions) return <p>No questions found for this quiz.</p>;

  return (
    <div className="quiz-page">
      <h2>{quiz.title}</h2>
      <p>Duration: {quiz.duration} mins</p>
      <hr />
      {quiz.questions.map((q, index) => (
        <div key={q.questionId} className="question-card">
          <p>
            <b>Q{index + 1}.</b> {q.questionText} (Marks: {q.marks})
          </p>
          {q.options?.map((opt) => (
            <label key={opt.optionId} className="option-label">
              <input
                type="radio"
                name={`question-${q.questionId}`}
                value={opt.optionText}
                checked={answers[q.questionId] === opt.optionText}
                onChange={(e) => handleChange(q.questionId, e.target.value)}
              />
              {opt.optionText}
            </label>
          ))}
        </div>
      ))}
      <button className="submit-btn" onClick={handleSubmit}>
        Submit Quiz
      </button>
    </div>
  );
};

export default QuizPage;
