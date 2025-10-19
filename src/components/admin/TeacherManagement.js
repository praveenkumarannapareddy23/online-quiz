import React, { useState, useEffect } from "react";
import {
  fetchTeachers,
  addTeacher,
  updateTeacher,
  deleteTeacher,
  fetchBranches,
  uploadTeachersExcel,
} from "../../services/adminService"; 
import "./AdminManagement.css"; 

const TeacherManagement = () => {
  const [teachers, setTeachers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [message, setMessage] = useState("");
  const [file, setFile] = useState(null);
  const [uploadErrors, setUploadErrors] = useState([]);

  const [editing, setEditing] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  const [teacherData, setTeacherData] = useState({
    empId: "",
    name: "",
    email: "",
    password: "", // Only for initial manual add
    branchId: "", // Use ID for dropdown
  });

  // ---------------- Load initial data ----------------
  const loadData = async () => {
    try {
      const [teachersRes, branchesRes] = await Promise.all([
        fetchTeachers(),
        fetchBranches(),
      ]);
      setTeachers(teachersRes.data);
      setBranches(branchesRes.data);
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to fetch data. Check network or API server.");
    }
  };

  useEffect(() => {
    loadData();
  }, []);


  // ---------------- Manual Add / Edit ----------------
// ---------------- Manual Add / Edit ----------------
const handleManualSubmit = async (e) => {
  e.preventDefault();
  setMessage("");

  const branch = branches.find(b => b.branchId === Number(teacherData.branchId));
  if (!branch) return setMessage("❌ Please select a Branch");

  // Payload differs for add vs edit
  const finalData = editing
    ? {
        name: teacherData.name,
        email: teacherData.email,
        branchId: teacherData.branchId, // PUT expects branchId
        ...(teacherData.password && { password: teacherData.password })
      }
    : {
        empId: teacherData.empId,
        name: teacherData.name,
        email: teacherData.email,
        branch: branch.branchName, // POST expects branchName
        ...(teacherData.password && { password: teacherData.password })
      };

  try {
    if (editing) {
      await updateTeacher(selectedTeacher.id, finalData);
      setMessage("✅ Teacher updated successfully");
    } else {
      await addTeacher(finalData);
      setMessage("✅ Teacher added successfully");
    }

    resetForm();
    loadData();
  } catch (err) {
    console.error(err);
    setMessage(err.response?.data?.message || "❌ Operation failed");
  }
};

// ---------------- Edit handler ----------------
const handleEdit = (teacher) => {
  setSelectedTeacher(teacher);
  setTeacherData({
    empId: teacher.empId,
    name: teacher.name,
    email: teacher.email,
    password: "",
    branchId: teacher.branch?.branchId || "", // map backend object to dropdown
  });
  setEditing(true);
};




  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete teacher: ${name}?`)) return;
    try {
      await deleteTeacher(id);
      setMessage("✅ Teacher deleted successfully");
      loadData();
    } catch (err) {
      console.error(err);
      setMessage("❌ Delete failed. Check if this teacher is assigned to courses.");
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
      const res = await uploadTeachersExcel(formData);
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

  const resetForm = () => {
    setTeacherData({ empId: "", name: "", email: "", password: "", branchId: "" });
    setEditing(false);
    setSelectedTeacher(null);
    setUploadErrors([]);
    setMessage("");
  };

   return (
    <div className="teacher-management">
      <h2>Teacher Management</h2>
      {message && <div className="message">{message}</div>}

      {/* Manual Add / Edit Form */}
      <div className="form-section">
        <h3>{editing ? "Edit Teacher" : "Add Teacher"}</h3>
        <form onSubmit={handleManualSubmit}>
          <input
            type="text"
            placeholder="Employee ID"
            value={teacherData.empId}
            onChange={(e) => setTeacherData({ ...teacherData, empId: e.target.value })}
            required
            disabled={editing} // Prevent changing ID on edit
          />
          <input
            type="text"
            placeholder="Full Name"
            value={teacherData.name}
            onChange={(e) => setTeacherData({ ...teacherData, name: e.target.value })}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={teacherData.email}
            onChange={(e) => setTeacherData({ ...teacherData, email: e.target.value })}
            required
          />
          
          
          {/* Branch Dropdown */}
          <select
            value={teacherData.branchId}
            onChange={(e) => setTeacherData({ ...teacherData, branchId: e.target.value })}
            required
          >
            <option value="">Select Branch</option>
            {branches.map((b) => (
              <option key={b.branchId} value={b.branchId}>
                {b.branchName}
              </option>
            ))}
          </select>

          <button type="submit">{editing ? "Update" : "Add"}</button>
          {editing && <button type="button" onClick={resetForm}>Cancel</button>}
        </form>
      </div>

      ---

      {/* Excel Upload */}
      <div className="form-section">
        <h3>Upload Teachers via Excel</h3>
        <form onSubmit={handleExcelUpload}>
          <input type="file" accept=".xlsx,.xls" onChange={handleFileChange} />
          <button type="submit" disabled={!file}>Upload Excel</button>
        </form>
      </div>

      {/* Display Excel Upload Errors */}
      {uploadErrors.length > 0 && (
        <div className="upload-errors">
          <h4>Skipped Rows Details:</h4>
          <ul style={{ paddingLeft: "20px" }}>
            {uploadErrors.map((error, index) => (
              <li key={index} style={{ color: "red", listStyleType: "disc", margin: "5px 0" }}>
                {error}
              </li>
            ))}
          </ul>
        </div>
      )}

      ---

      {/* Teachers Table */}
      <div className="list-section">
        <h3>Teachers ({teachers.length})</h3>
        <table>
          <thead>
            <tr>
              <th>Emp ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Branch</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {teachers.map((t) => (
              <tr key={t.id}>
                <td>{t.empId}</td>
                <td>{t.name}</td>
                <td>{t.email}</td>
                <td>{t.branch?.branchName}</td> {/* Assumes backend returns branch name as a string */}
                <td>
                  <button onClick={() => handleEdit(t)}>Edit</button>
                  <button onClick={() => handleDelete(t.id, t.name)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeacherManagement;