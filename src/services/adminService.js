import axios from "axios";

const API_BASE = "http://localhost:8081/api"; // Update port if needed

// ---------------- Helper: JWT headers ----------------
const getAuthHeaders = () => {
  const token = sessionStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// ---------------- Branch APIs ----------------
export const fetchBranches = () =>
  axios.get(`${API_BASE}/academic/branches`, { headers: getAuthHeaders() });

export const addBranch = (branchData) =>
  axios.post(`${API_BASE}/academic/branches`, branchData, { headers: getAuthHeaders() });

export const deleteBranch = (branchId) =>
  axios.delete(`${API_BASE}/academic/branches/${branchId}`, { headers: getAuthHeaders() });

export const updateBranch = (branchId, branchData) =>
  axios.put(`${API_BASE}/academic/branches/${branchId}`, branchData, { headers: getAuthHeaders() });

// ---------------- Semester APIs ----------------
export const fetchSemesters = () =>
  axios.get(`${API_BASE}/academic/semesters`, { headers: getAuthHeaders() });

export const addSemester = (semesterData) =>
  axios.post(`${API_BASE}/academic/semesters`, semesterData, { headers: getAuthHeaders() });

export const deleteSemester = (semesterId) =>
  axios.delete(`${API_BASE}/academic/semesters/${semesterId}`, { headers: getAuthHeaders() });

export const updateSemester = (semesterId, semesterData) =>
  axios.put(`${API_BASE}/academic/semesters/${semesterId}`, semesterData, { headers: getAuthHeaders() });

// ---------------- Section APIs ----------------
export const fetchSections = () =>
  axios.get(`${API_BASE}/academic/sections`, { headers: getAuthHeaders() });

export const addSection = (sectionData) =>
  axios.post(`${API_BASE}/academic/sections`, sectionData, { headers: getAuthHeaders() });

export const deleteSection = (sectionId) =>
  axios.delete(`${API_BASE}/academic/sections/${sectionId}`, { headers: getAuthHeaders() });

export const updateSection = (sectionId, sectionData) =>
  axios.put(`${API_BASE}/academic/sections/${sectionId}`, sectionData, { headers: getAuthHeaders() });

// ---------------- Student APIs ----------------
export const fetchStudents = () =>
  axios.get(`${API_BASE}/admin/students`, { headers: getAuthHeaders() });

export const addStudent = (studentData) =>
  axios.post(`${API_BASE}/admin/students`, studentData, { headers: getAuthHeaders() });

export const updateStudent = (studentId, studentData) =>
  axios.put(`${API_BASE}/admin/students/${studentId}`, studentData, { headers: getAuthHeaders() });

export const deleteStudent = (studentId) =>
  axios.delete(`${API_BASE}/admin/students/${studentId}`, { headers: getAuthHeaders() });

export const uploadStudentsExcel = (formData) =>
  axios.post(`${API_BASE}/admin/students/upload-excel`, formData, {
    headers: { ...getAuthHeaders(), "Content-Type": "multipart/form-data" },
  });

// ---------------- Teacher APIs ----------------
export const fetchTeachers = () =>
  axios.get(`${API_BASE}/admin/teachers`, { headers: getAuthHeaders() });

export const addTeacher = (teacherData) =>
  axios.post(`${API_BASE}/admin/teachers`, teacherData, { headers: getAuthHeaders() });

export const updateTeacher = (teacherId, teacherData) =>
  axios.put(`${API_BASE}/admin/teachers/${teacherId}`, teacherData, { headers: getAuthHeaders() });

export const deleteTeacher = (teacherId) =>
  axios.delete(`${API_BASE}/admin/teachers/${teacherId}`, { headers: getAuthHeaders() });

export const uploadTeachersExcel = (formData) =>
  axios.post(`${API_BASE}/admin/teachers/upload-excel`, formData, {
    headers: { ...getAuthHeaders(), "Content-Type": "multipart/form-data" },
  });
