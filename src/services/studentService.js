import api from "./api";

export const fetchStudents = () => api.get("/students/list");
export const uploadStudentsExcel = (formData) =>
  api.post("/students/upload-excel", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const addStudent = (data) => api.post("/students/add", data);
export const updateStudent = (id, data) => api.put(`/students/update/${id}`, data);
export const deleteStudent = (id) => api.delete(`/students/delete/${id}`);

export const updateStudentProfile = (studentData) => {
  return api.put("/student/profile", studentData);
};