import React, { useState, useEffect } from "react";
import {
  fetchBranches,
  fetchSemesters,
  fetchSections,
  addBranch,
  addSemester,
  addSection,
  deleteBranch,
  deleteSemester,
  deleteSection,
  // Assuming update functions are also imported for completeness 
  // updateBranch, updateSemester, updateSection
} from "../../services/adminService";

import "./AcademicManagement.css";

const AcademicManagement = () => {
  const [branches, setBranches] = useState([]);
  const [semesters, setSemesters] = useState([]);
  const [sections, setSections] = useState([]);
  const [message, setMessage] = useState("");

  const [branchData, setBranchData] = useState({ branchName: "" });
  const [semesterData, setSemesterData] = useState({ semesterName: "", branchId: "" });
  const [sectionData, setSectionData] = useState({ sectionName: "", semesterId: "" });

  // Edit states are initialized but not used in this simplified version
  // const [editingBranch, setEditingBranch] = useState(null);
  // const [editingSemester, setEditingSemester] = useState(null);
  // const [editingSection, setEditingSection] = useState(null);
  
  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [branchRes, semesterRes, sectionRes] = await Promise.all([
        fetchBranches(),
        fetchSemesters(),
        fetchSections(),
      ]);

      setBranches(branchRes.data);
      setSemesters(semesterRes.data);
      setSections(sectionRes.data);
      setMessage("✅ Academic data fetched successfully");
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to fetch academic data");
    }
  };

  // Add Branch
  const handleBranchSubmit = async (e) => {
    e.preventDefault();
    try {
      // The payload only requires branchName, the backend handles the ID.
      await addBranch(branchData); 
      setMessage("✅ Branch added successfully");
      setBranchData({ branchName: "" });
      fetchAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "❌ Failed to add branch");
    }
  };

  // Add Semester
  const handleSemesterSubmit = async (e) => {
    e.preventDefault();
    if (!semesterData.branchId) {
      setMessage("❌ Please select a branch for the semester");
      return;
    }
    try {
      // The backend expects the branch ID for association
      const payload = {
        semesterName: semesterData.semesterName,
        branchId: semesterData.branchId, // Sending the ID
      };
      await addSemester(payload);
      setMessage("✅ Semester added successfully");
      setSemesterData({ semesterName: "", branchId: "" });
      fetchAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "❌ Failed to add semester");
    }
  };

  // Add Section
  const handleSectionSubmit = async (e) => {
    e.preventDefault();
    if (!sectionData.semesterId) {
      setMessage("❌ Please select a semester for the section");
      return;
    }
    try {
      // The backend expects the semester ID for association
      const payload = {
        sectionName: sectionData.sectionName,
        semesterId: sectionData.semesterId, // Sending the ID
      };
      await addSection(payload);
      setMessage("✅ Section added successfully");
      setSectionData({ sectionName: "", semesterId: "" });
      fetchAll();
    } catch (err) {
      setMessage(err.response?.data?.message || "❌ Failed to add section");
    }
  };

  // Delete handler
  const handleDelete = async (type, id, name) => {
    if (!window.confirm(`Are you sure you want to delete ${type}: ${name}?`)) return;
    try {
      if (type === "branch") await deleteBranch(id);
      if (type === "semester") await deleteSemester(id);
      if (type === "section") await deleteSection(id);
      setMessage(`✅ ${type} deleted successfully`);
      fetchAll();
    } catch (err) {
      setMessage(`❌ Failed to delete ${type}. It might be linked to other records.`);
    }
  };

return (
    <div className="academic-management">
      {message && <div className="message">{message}</div>}

      <div className="academic-forms">
        {/* Branch Form */}
        <div className="form-section">
          <h3>Create Branch</h3>
          <form onSubmit={handleBranchSubmit}>
            <input
              type="text"
              placeholder="Branch Name"
              value={branchData.branchName}
              onChange={(e) => setBranchData({ branchName: e.target.value })}
              required
            />
            <button type="submit">Add</button>
          </form>
        </div>

        {/* Semester Form */}
        <div className="form-section">
          <h3>Create Semester</h3>
          <form onSubmit={handleSemesterSubmit}>
            <input
              type="text"
              placeholder="Semester Name/Number"
              value={semesterData.semesterName}
              onChange={(e) =>
                setSemesterData({ ...semesterData, semesterName: e.target.value })
              }
              required
            />
            <select
              value={semesterData.branchId}
              onChange={(e) =>
                setSemesterData({ ...semesterData, branchId: e.target.value })
              }
              required
            >
              <option value="">Select Branch</option>
              {branches.map((b) => (
                <option key={b.branchId} value={b.branchId}>
                  {b.branchName}
                </option>
              ))}
            </select>
            <button type="submit">Add</button>
          </form>
        </div>

        {/* Section Form */}
        <div className="form-section">
          <h3>Create Section</h3>
          <form onSubmit={handleSectionSubmit}>
            <input
              type="text"
              placeholder="Section Name"
              value={sectionData.sectionName}
              onChange={(e) =>
                setSectionData({ ...sectionData, sectionName: e.target.value })
              }
              required
            />
            <select
              value={sectionData.semesterId}
              onChange={(e) =>
                setSectionData({ ...sectionData, semesterId: e.target.value })
              }
              required
            >
              <option value="">Select Semester</option>
              {semesters.map((s) => (
                <option key={s.semesterId} value={s.semesterId}>
                  {s.semesterName} ({s.branch.branchName})
                </option>
              ))}
            </select>
            <button type="submit">Add</button>
          </form>
        </div>
      </div>

      {/* Lists */}
      <div className="academic-lists">
        {/* Branches */}
        <div className="list-section">
          <h3>Branches ({branches.length})</h3>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {branches.map((b) => (
                <tr key={b.branchId}>
                  <td>{b.branchName}</td>
                  <td>
                    <button onClick={() => handleDelete("branch", b.branchId, b.branchName)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Semesters */}
        <div className="list-section">
          <h3>Semesters ({semesters.length})</h3>
          <table>
            <thead>
              <tr>
                <th>Branch</th>
                <th>Name</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {semesters.map((s) => (
                <tr key={s.semesterId}>
                  <td>{s.semesterName}</td>
                  <td>{s.branch?.branchName || "-"}</td>
                  <td>
                    <button onClick={() => handleDelete("semester", s.semesterId, s.semesterName)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Sections */}
        <div className="list-section">
          <h3>Sections ({sections.length})</h3>
          <table>
            <thead>
              <tr>
                <th>Branch</th>
                <th>Semester</th>
                <th>Section</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {sections.map((sec) => (
                <tr key={sec.sectionId}>
                  <td>{sec.sectionName}</td>
                  <td>{sec.semester?.semesterName || "-"}</td>
                  <td>{sec.semester?.branch?.branchName || "-"}</td>
                  <td>
                    <button
                      onClick={() => handleDelete("section", sec.sectionId, sec.sectionName)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AcademicManagement;
