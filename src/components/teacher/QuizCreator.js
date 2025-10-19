import React, { useState } from "react";
import api from "../../services/api";
import "./QuizCreator.css";

const QuizCreator = ({ teacher }) => {
  const [quiz, setQuiz] = useState({
    title: "",
    description: "",
    durationMinutes: 30,
  });

  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState({
    questionText: "",
    questionType: "single_choice",
    imageUrl: "",
    marks: 1,
    options: [{ optionText: "", isCorrect: false, matchPair: "" }],
  });

  const [message, setMessage] = useState("");

  const questionTypes = [
    { value: "single_choice", label: "Single Choice" },
    { value: "multiple_choice", label: "Multiple Choice" },
    { value: "true_false", label: "True/False" },
    { value: "image_based", label: "Image Based" },
    { value: "match_following", label: "Match the Following" },
  ];

  // ✅ Quiz basic info
  const handleQuizChange = (e) => {
    const { name, value } = e.target;
    setQuiz({
      ...quiz,
      [name]: name === "durationMinutes" ? parseInt(value) || 0 : value,
    });
  };

  // ✅ Question fields
  const handleQuestionChange = (e) => {
    setCurrentQuestion({ ...currentQuestion, [e.target.name]: e.target.value });
  };

  const handleQuestionTypeChange = (type) => {
    let options = [];
    if (type === "true_false") {
      options = [
        { optionText: "True", isCorrect: false, matchPair: "" },
        { optionText: "False", isCorrect: false, matchPair: "" },
      ];
    } else if (type === "match_following") {
      options = [
        { optionText: "", isCorrect: true, matchPair: "" },
        { optionText: "", isCorrect: true, matchPair: "" },
      ];
    } else {
      options = [{ optionText: "", isCorrect: false, matchPair: "" }];
    }
    setCurrentQuestion({ ...currentQuestion, questionType: type, options });
  };

  // ✅ Option handling
  const addOption = () => {
    setCurrentQuestion({
      ...currentQuestion,
      options: [
        ...currentQuestion.options,
        { optionText: "", isCorrect: false, matchPair: "" },
      ],
    });
  };

  const updateOption = (index, field, value) => {
    const newOptions = [...currentQuestion.options];
    newOptions[index][field] = value;

    // Only one correct answer for single choice
    if (field === "isCorrect" && currentQuestion.questionType === "single_choice" && value) {
      newOptions.forEach((opt, i) => {
        if (i !== index) opt.isCorrect = false;
      });
    }

    setCurrentQuestion({ ...currentQuestion, options: newOptions });
  };

  const removeOption = (index) => {
    setCurrentQuestion({
      ...currentQuestion,
      options: currentQuestion.options.filter((_, i) => i !== index),
    });
  };

  // ✅ Add question
  const addQuestion = () => {
    if (!currentQuestion.questionText.trim()) {
      setMessage("Question text is required");
      return;
    }

    const hasCorrect = currentQuestion.options.some(
      (opt) => opt.isCorrect || opt.matchPair
    );
    if (!hasCorrect && currentQuestion.questionType !== "match_following") {
      setMessage("At least one correct answer is required");
      return;
    }

    setQuestions((prev) => [...prev, { ...currentQuestion }]);
    setCurrentQuestion({
      questionText: "",
      questionType: "single_choice",
      imageUrl: "",
      marks: 1,
      options: [{ optionText: "", isCorrect: false, matchPair: "" }],
    });
    setMessage("Question added successfully");
  };

  const removeQuestion = (index) => {
    setQuestions((prev) => prev.filter((_, i) => i !== index));
  };

  // ✅ Create quiz (no scheduling)
  const createQuiz = async () => {
    if (!quiz.title.trim() || questions.length === 0) {
      setMessage("Quiz title and at least one question are required");
      return;
    }

    const totalMarks = questions.reduce(
      (sum, q) => sum + (parseInt(q.marks) || 1),
      0
    );

    const quizData = {
      title: quiz.title,
      description: quiz.description,
      duration: parseInt(quiz.durationMinutes) || 30,
      totalMarks,
      questions: questions.map((q) => ({
        questionText: q.questionText,
        questionType: q.questionType,
        marks: parseInt(q.marks) || 1,
        options: q.options.map((o) => ({
          optionText: o.optionText,
          isCorrect: o.isCorrect,
          matchPair: o.matchPair,
        })),
      })),
    };

    try {
      const response = await api.post("/quizzes/create", quizData);
      if (response.data.success) {
        setMessage("✅ Quiz created successfully!");
        setQuiz({ title: "", description: "", durationMinutes: 30 });
        setQuestions([]);
      } else {
        setMessage(response.data.message || "Failed to create quiz");
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to create quiz");
    }
  };

  return (
    <div className="quiz-creator">
      <h3>Create New Quiz</h3>
      {message && <div className="message">{message}</div>}

      {/* ✅ Quiz Info */}
      <div className="quiz-info">
        <h4>Quiz Information</h4>
        <input
          type="text"
          name="title"
          placeholder="Quiz Title"
          value={quiz.title}
          onChange={handleQuizChange}
        />
        <textarea
          name="description"
          placeholder="Quiz Description"
          value={quiz.description}
          onChange={handleQuizChange}
        />
        <input
          type="number"
          name="durationMinutes"
          placeholder="Duration (minutes)"
          value={quiz.durationMinutes}
          onChange={handleQuizChange}
        />
      </div>

      {/* ✅ Add Question Section */}
      <div className="question-creator">
        <h4>Add Question</h4>
        <select
          value={currentQuestion.questionType}
          onChange={(e) => handleQuestionTypeChange(e.target.value)}
        >
          {questionTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>

        <textarea
          name="questionText"
          placeholder="Question Text"
          value={currentQuestion.questionText}
          onChange={handleQuestionChange}
        />

        {currentQuestion.questionType === "image_based" && (
          <input
            type="url"
            name="imageUrl"
            placeholder="Image URL"
            value={currentQuestion.imageUrl}
            onChange={handleQuestionChange}
          />
        )}

        <input
          type="number"
          name="marks"
          placeholder="Marks"
          value={currentQuestion.marks}
          onChange={handleQuestionChange}
          min="1"
        />

        {/* ✅ Options */}
        <div className="options-section">
          <h5>Options</h5>
          {currentQuestion.options.map((option, index) => (
            <div key={index} className="option-row">
              <input
                type="text"
                placeholder={
                  currentQuestion.questionType === "match_following"
                    ? "Left side"
                    : "Option text"
                }
                value={option.optionText}
                onChange={(e) =>
                  updateOption(index, "optionText", e.target.value)
                }
              />
              {currentQuestion.questionType === "match_following" ? (
                <input
                  type="text"
                  placeholder="Right side (match)"
                  value={option.matchPair}
                  onChange={(e) =>
                    updateOption(index, "matchPair", e.target.value)
                  }
                />
              ) : (
                <label>
                  <input
                    type={
                      currentQuestion.questionType === "single_choice"
                        ? "radio"
                        : "checkbox"
                    }
                    checked={option.isCorrect}
                    onChange={(e) =>
                      updateOption(index, "isCorrect", e.target.checked)
                    }
                  />
                  Correct
                </label>
              )}
              {currentQuestion.options.length > 1 &&
                currentQuestion.questionType !== "true_false" && (
                  <button type="button" onClick={() => removeOption(index)}>
                    Remove
                  </button>
                )}
            </div>
          ))}
          {currentQuestion.questionType !== "true_false" && (
            <button type="button" onClick={addOption}>
              Add Option
            </button>
          )}
        </div>

        <button type="button" onClick={addQuestion}>
          Add Question
        </button>
      </div>

      {/* ✅ Display Added Questions */}
      <div className="questions-list">
        <h4>Questions ({questions.length})</h4>
        {questions.map((q, index) => (
          <div key={index} className="question-item">
            <span>
              {index + 1}. {q.questionText} ({q.questionType}) - {q.marks} marks
            </span>
            <button onClick={() => removeQuestion(index)}>Remove</button>
          </div>
        ))}
      </div>

      <button
        className="create-quiz-btn"
        onClick={createQuiz}
        disabled={questions.length === 0}
      >
        Create Quiz
      </button>
    </div>
  );
};

export default QuizCreator;
