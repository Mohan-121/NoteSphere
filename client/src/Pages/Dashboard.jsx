import { useCallback, useEffect, useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import {
    NotebookPen,
    Users,
    Pin,
    Clock,
    Plus,
    ArrowRight,
} from "lucide-react";

import { useAuth } from "../context/useAuth";
import { notesAPI } from "../services/api";
import NoteCard from "../Components/NoteCard";

function Dashboard() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { search } = useOutletContext();

    const [notes, setNotes] = useState([]);
    const [stats, setStats] = useState({ total: 0, shared: 0, pinned: 0, recent: 0 });
    const [loading, setLoading] = useState(true);

    const todayLabel = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "2-digit",
        year: "numeric",
    });

    const fetchDashboardData = useCallback(async () => {
        try {
            const [notesRes, statsRes] = await Promise.all([
                notesAPI.getAll(search ? { search } : undefined),
                notesAPI.getStats(),
            ]);
            setNotes(notesRes.data);
            setStats(statsRes.data);
        } catch {
            // Handled gracefully with empty state
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        let cancelled = false;
        Promise.all([
            notesAPI.getAll(search ? { search } : undefined),
            notesAPI.getStats(),
        ])
            .then(([notesRes, statsRes]) => {
                if (cancelled) return;
                setNotes(notesRes.data);
                setStats(statsRes.data);
            })
            .catch(() => {
                // Handled gracefully with empty state
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [search]);

    const handlePinToggle = async (note) => {
        await notesAPI.update(note._id, { pinned: !note.pinned });
        fetchDashboardData();
    };

    const handleDelete = async (note) => {
        await notesAPI.moveToTrash(note._id);
        fetchDashboardData();
    };

    const statCards = [
        {
            title: "Total Notes",
            value: stats.total,
            icon: NotebookPen,
            color: "bg-blue-50 text-blue-600 border-blue-100",
        },
        {
            title: "Shared Notes",
            value: stats.shared,
            icon: Users,
            color: "bg-purple-50 text-purple-600 border-purple-100",
        },
        {
            title: "Pinned Notes",
            value: stats.pinned,
            icon: Pin,
            color: "bg-amber-50 text-amber-600 border-amber-100",
        },
        {
            title: "Recent Notes",
            value: stats.recent,
            icon: Clock,
            color: "bg-emerald-50 text-emerald-600 border-emerald-100",
        },
    ];

    return (
        <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="mb-1.5 text-sm font-medium text-slate-500">
                        {todayLabel}
                    </p>

                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                        Welcome back, {user?.name || "there"}!
                    </h1>

                    <p className="mt-1.5 text-slate-500">
                        Manage your notes and collaborate with your team.
                    </p>
                </div>

                <button
                    onClick={() => navigate("/notes/new")}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:from-blue-700 hover:to-indigo-700"
                >
                    <Plus size={18} />
                    New Note
                </button>
            </div>

            {/* Statistics */}
            <div className="mb-9 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((stat) => {
                    const Icon = stat.icon;
                    return (
                        <div
                            key={stat.title}
                            className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
                        >
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-500">
                                        {stat.title}
                                    </p>
                                    <h2 className="mt-2 text-3xl font-bold text-slate-900">
                                        {stat.value}
                                    </h2>
                                </div>

                                <div className={`rounded-xl border p-3 ${stat.color}`}>
                                    <Icon size={22} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Recent Notes */}
            <div className="mb-5 flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">
                        Recent Notes
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Your recently created and updated notes.
                    </p>
                </div>

                <button
                    onClick={() => navigate("/notes")}
                    className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                    View all <ArrowRight size={16} />
                </button>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {[1, 2, 3].map((item) => (
                        <div
                            key={item}
                            className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                        />
                    ))}
                </div>
            ) : notes.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {notes.slice(0, 6).map((note) => (
                        <NoteCard
                            key={note._id}
                            note={note}
                            onPinToggle={handlePinToggle}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
                    <h3 className="text-lg font-semibold text-slate-800">
                        {search ? "No matching notes found" : "No notes yet"}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-500">
                        {search
                            ? "Try adjusting your search keywords."
                            : "Create your first note to get started."}
                    </p>
                    {!search && (
                        <button
                            onClick={() => navigate("/notes/new")}
                            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                        >
                            <Plus size={16} />
                            Create Note
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}

export default Dashboard;
