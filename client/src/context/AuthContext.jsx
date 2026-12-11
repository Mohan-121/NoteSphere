import { useEffect, useState } from "react";
import { AuthContext } from "./authContextInstance";
import { authAPI } from "../services/api";

export function AuthProvider({ children }) {
    const [user, setUser] = useState(() => {
        try {
            const saved = localStorage.getItem("notesphere_user");
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });
    const [loading, setLoading] = useState(() =>
        Boolean(localStorage.getItem("notesphere_token"))
    );

    const saveSession = (userData, token) => {
        localStorage.setItem("notesphere_token", token);
        localStorage.setItem("notesphere_user", JSON.stringify(userData));
        setUser(userData);
    };

    const clearSession = () => {
        localStorage.removeItem("notesphere_token");
        localStorage.removeItem("notesphere_user");
        setUser(null);
    };

    useEffect(() => {
        const token = localStorage.getItem("notesphere_token");
        if (!token) return;

        authAPI
            .getMe()
            .then((res) => {
                setUser(res.data.user);
                localStorage.setItem("notesphere_user", JSON.stringify(res.data.user));
            })
            .catch(() => {
                clearSession();
            })
            .finally(() => {
                setLoading(false);
            });
    }, []);

    const login = async (credentials) => {
        const res = await authAPI.login(credentials);
        saveSession(res.data.user, res.data.token);
        return res.data.user;
    };

    const register = async (payload) => {
        const res = await authAPI.register(payload);
        saveSession(res.data.user, res.data.token);
        return res.data.user;
    };

    const updateUser = async (payload) => {
        const res = await authAPI.updateProfile(payload);
        setUser(res.data.user);
        localStorage.setItem("notesphere_user", JSON.stringify(res.data.user));
        return res.data.user;
    };

    const logout = () => {
        clearSession();
    };

    return (
        <AuthContext.Provider
            value={{ user, loading, login, register, updateUser, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}
