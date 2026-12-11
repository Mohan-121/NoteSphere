import axios from "axios";

const rawBaseUrl = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");
const baseURL = rawBaseUrl.endsWith("/api") ? rawBaseUrl : `${rawBaseUrl}/api`;

const api = axios.create({
    baseURL,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("notesphere_token");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem("notesphere_token");
            localStorage.removeItem("notesphere_user");
            if (!["/login", "/register"].includes(window.location.pathname)) {
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);

export const authAPI = {
    register: (data) => api.post("/auth/register", data),
    login: (data) => api.post("/auth/login", data),
    getMe: () => api.get("/auth/me"),
    updateProfile: (data) => api.put("/auth/profile", data),
};

export const notesAPI = {
    getAll: (params) => api.get("/notes", { params }),
    getShared: (params) => api.get("/notes/shared", { params }),
    getStats: () => api.get("/notes/stats"),
    getTrash: () => api.get("/notes/trash"),
    getById: (id) => api.get(`/notes/${id}`),
    create: (data) => api.post("/notes", data),
    update: (id, data) => api.put(`/notes/${id}`, data),
    share: (id, data) => api.patch(`/notes/${id}/share`, data),
    moveToTrash: (id) => api.delete(`/notes/${id}`),
    restore: (id) => api.patch(`/notes/${id}/restore`),
    permanentDelete: (id) => api.delete(`/notes/${id}/permanent`),
};

export default api;
