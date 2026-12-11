import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute, PublicOnlyRoute } from "./Components/ProtectedRoute";
import MainLayout from "./Layouts/MainLayout";

import Dashboard from "./Pages/Dashboard";
import Notes from "./Pages/Notes";
import SharedNotes from "./Pages/SharedNotes";
import NoteEditor from "./Pages/NoteEditor";
import Trash from "./Pages/Trash";
import Profile from "./Pages/Profile";
import Login from "./Pages/Login";
import Register from "./Pages/Register";

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {/* Authentication Pages */}
                    <Route
                        path="/login"
                        element={
                            <PublicOnlyRoute>
                                <Login />
                            </PublicOnlyRoute>
                        }
                    />
                    <Route
                        path="/register"
                        element={
                            <PublicOnlyRoute>
                                <Register />
                            </PublicOnlyRoute>
                        }
                    />

                    {/* Main Application */}
                    <Route
                        element={
                            <ProtectedRoute>
                                <MainLayout />
                            </ProtectedRoute>
                        }
                    >
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/notes" element={<Notes />} />
                        <Route path="/notes/new" element={<NoteEditor />} />
                        <Route path="/notes/:id" element={<NoteEditor />} />
                        <Route path="/shared" element={<SharedNotes />} />
                        <Route path="/trash" element={<Trash />} />
                        <Route path="/profile" element={<Profile />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
