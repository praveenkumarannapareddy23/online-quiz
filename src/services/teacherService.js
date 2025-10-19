import api from "./api";

export const fetchTeachers = () => api.get("/teachers/list");
export const uploadTeachersExcel = (formData) =>
  api.post("/teachers/upload-excel", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const addTeacher = (data) => api.post("/teachers/add", data);
export const updateTeacher = (id, data) => api.put(`/teachers/update/${id}`, data);
export const deleteTeacher = (id) => api.delete(`/teachers/delete/${id}`);
