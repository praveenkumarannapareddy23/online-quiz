import React, { useState, useEffect } from "react";
import {
  fetchStudents,
  addStudent,
  updateStudent,
  deleteStudent,
  uploadStudentsExcel,
  fetchBranches,
  fetchSemesters,
  fetchSections,
} from "../../services/adminService";
import "./AdminManagement.css";

// Helper function to find a name by its ID from a list
const findNameById = (id, list, idKey, nameKey) => {
  const item = list.find((item) => String(item[idKey]) === String(id));
  return item ? item[nameKey] : "";
};

const StudentManagement = () => {
  const [students, setStudents] = useState([]);
  const [branches, setBranches] = useState([]);
  const [allSemesters, setAllSemesters] = useState([]);
  const [allSections, setAllSections] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [sections, setSections] = useState([]);
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);

  const [editing, setEditing] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [uploadErrors, setUploadErrors] = useState([]);

  const [studentData, setStudentData] = useState({
    stdId: "",
    name: "",
    email: "",
    password: "",
    branchId: "",
    semesterId: "",
    sectionId: "",
  });

  // ---------------- Load initial data ----------------
  const loadData = async () => {
    try {
      const [studentsRes, branchesRes, semestersRes, sectionsRes] =
        await Promise.all([
          fetchStudents(),
          fetchBranches(),
          fetchSemesters(),
          fetchSections(),
        ]);

      setStudents(studentsRes.data);
      setBranches(branchesRes.data);
      setAllSemesters(semestersRes.data);
      setAllSections(sectionsRes.data);
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to fetch data");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // ---------------- Cascading Dropdowns ----------------
  useEffect(() => {
    if (studentData.branchId) {
      const filteredSemesters = allSemesters.filter(
        (s) => String(s.branch.branchId) === String(studentData.branchId)
      );
      setSemesters(filteredSemesters);

      // Reset dependent dropdowns
      setStudentData((prev) => ({ ...prev, semesterId: "", sectionId: "" }));
      setSections([]);
    } else {
      setSemesters([]);
      setSections([]);
    }
  }, [studentData.branchId, allSemesters]);

  useEffect(() => {
    if (studentData.semesterId) {
      const filteredSections = allSections.filter(
        (sec) => String(sec.semester.semesterId) === String(studentData.semesterId)
      );
      setSections(filteredSections);
      setStudentData((prev) => ({ ...prev, sectionId: "" }));
    } else {
      setSections([]);
    }
  }, [studentData.semesterId, allSections]);

  // ---------------- Manual Add / Edit ----------------
  const handleManualSubmit = async (e) => {
    e.preventDefault();

    const finalData = {
      stdId: studentData.stdId,
      name: studentData.name,
      email: studentData.email,
      password: studentData.password,
      branch: findNameById(studentData.branchId, branches, "branchId", "branchName"),
      semester: findNameById(studentData.semesterId, allSemesters, "semesterId", "semesterName"),
      section: findNameById(studentData.sectionId, allSections, "sectionId", "sectionName"),
    };

    if (!finalData.branch || !finalData.semester || !finalData.section) {
      return setMessage("❌ Please select valid Branch, Semester, and Section.");
    }

    try {
      if (editing) {
        await updateStudent(selectedStudent.id, finalData);
        setMessage("✅ Student updated successfully");
      } else {
        const res = await addStudent(finalData);
        const { defaultPassword } = res.data;
        setMessage(`✅ Student added successfully. Default password: ${defaultPassword}`);
      }
      resetForm();
      loadData();
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || "❌ Failed");
    }
  };

  // ---------------- Handle Edit ----------------
  const handleEdit = (student) => {
  setSelectedStudent(student);

  // 1️⃣ Branch
  const branchToEdit = branches.find(b => b.branchName === student.branch);
  if (!branchToEdit) return setMessage("❌ Branch not found");

  // 2️⃣ Filter semesters by this branch
  const branchSemesters = allSemesters.filter(
    s => String(s.branch.branchId) === String(branchToEdit.branchId)
  );
  const semesterToEdit = branchSemesters.find(s => s.semesterName === student.semester);

  if (!semesterToEdit) return setMessage("❌ Semester not found for this branch");

  // 3️⃣ Filter sections by this semester
  const semesterSections = allSections.filter(
    sec => String(sec.semester.semesterId) === String(semesterToEdit.semesterId)
  );
  const sectionToEdit = semesterSections.find(sec => sec.sectionName === student.section);

  if (!sectionToEdit) return setMessage("❌ Section not found for this semester");

  // 4️⃣ Set state
  setStudentData({
    stdId: student.stdId,
    name: student.name,
    email: student.email,
    password: "",
    branchId: branchToEdit.branchId,
    semesterId: semesterToEdit.semesterId,
    sectionId: sectionToEdit.sectionId,
  });

  setEditing(true);
};


  // ---------------- Delete ----------------
  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name}?`)) return;
    try {
      await deleteStudent(id);
      setMessage("✅ Student deleted successfully");
      loadData();
    } catch (err) {
      console.error(err);
      setMessage("❌ Delete failed");
    }
  };

  // ---------------- Excel Upload ----------------
  const handleFileChange = (e) => setFile(e.target.files[0]);

  const handleExcelUpload = async (e) => {
    e.preventDefault();
    setMessage("");
    setUploadErrors([]);

    if (!file) return setMessage("❌ Please select an Excel file");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await uploadStudentsExcel(formData);
      const { message: responseMessage, defaultPassword, errors } = res.data;
      setMessage(`✅ ${responseMessage}. Default password: ${defaultPassword}`);
      setUploadErrors(errors || []);
      setFile(null);
      loadData();
    } catch (err) {
      console.error(err);
      const errorData = err.response?.data;
      setMessage(errorData?.message || "❌ Upload failed");
      setUploadErrors([]);
    }
  };

  // ---------------- Reset Form ----------------
  const resetForm = () => {
    setStudentData({
      stdId: "",
      name: "",
      email: "",
      password: "",
      branchId: "",
      semesterId: "",
      sectionId: "",
    });
    setEditing(false);
    setSelectedStudent(null);
    setSemesters([]);
    setSections([]);
    setUploadErrors([]);
    setMessage("");
  };

  return (
    <div className="student-management">
      {message && <div className="message">{message}</div>}

      {/* Manual Add / Edit */}
      <div className="form-section">
        <h3>{editing ? "Edit Student" : "Add Student"}</h3>
        <form onSubmit={handleManualSubmit}>
          <input
            type="text"
            placeholder="Student ID"
            value={studentData.stdId}
            onChange={(e) => setStudentData({ ...studentData, stdId: e.target.value })}
            required
            disabled={editing}
          />
          <input
            type="text"
            placeholder="Full Name"
            value={studentData.name}
            onChange={(e) => setStudentData({ ...studentData, name: e.target.value })}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={studentData.email}
            onChange={(e) => setStudentData({ ...studentData, email: e.target.value })}
            required
          />
          <select
            value={studentData.branchId}
            onChange={(e) => setStudentData({ ...studentData, branchId: e.target.value })}
            required
          >
            <option value="">Select Branch</option>
            {branches.map((b) => (
              <option key={b.branchId} value={b.branchId}>
                {b.branchName}
              </option>
            ))}
          </select>
          <select
            value={studentData.semesterId}
            onChange={(e) => setStudentData({ ...studentData, semesterId: e.target.value })}
            required
            disabled={semesters.length === 0}
          >
            <option value="">Select Semester</option>
            {semesters.map((s) => (
              <option key={s.semesterId} value={s.semesterId}>
                {s.semesterName}
              </option>
            ))}
          </select>
          <select
            value={studentData.sectionId}
            onChange={(e) => setStudentData({ ...studentData, sectionId: e.target.value })}
            required
            disabled={sections.length === 0}
          >
            <option value="">Select Section</option>
            {sections.map((sec) => (
              <option key={sec.sectionId} value={sec.sectionId}>
                {sec.sectionName}
              </option>
            ))}
          </select>
          <button type="submit">{editing ? "Update" : "Add"}</button>
          {editing && <button type="button" onClick={resetForm}>Cancel</button>}
        </form>
      </div>

      {/* Excel Upload */}
      <div className="form-section">
        <h3>Upload Students via Excel</h3>
        <form onSubmit={handleExcelUpload}>
          <input type="file" accept=".xlsx,.xls" onChange={handleFileChange} />
          <button type="submit">Upload Excel</button>
        </form>
      </div>

      {uploadErrors.length > 0 && (
        <div className="upload-errors">
          <h4>Skipped Rows Details:</h4>
          <ul>
            {uploadErrors.map((error, index) => (
              <li key={index} style={{ color: "red" }}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Students Table */}
      <div className="list-section">
        <h3>Students ({students.length})</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Branch</th>
              <th>Semester</th>
              <th>Section</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id}>
                <td>{s.stdId}</td>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.branch}</td>
                <td>{s.semester}</td>
                <td>{s.section}</td>
                <td>
                  <button onClick={() => handleEdit(s)}>Edit</button>
                  <button onClick={() => handleDelete(s.id, s.name)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default StudentManagement;
