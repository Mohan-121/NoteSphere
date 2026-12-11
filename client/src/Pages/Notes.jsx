import { useCallback, useEffect, useState } from "react";
import { useOutletContext, useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";

import { notesAPI } from "../services/api";
import NoteCard from "../Components/NoteCard";

const CATEGORIES = ["All", "Personal", "Education", "Development", "Team Work", "Business"];

function Notes() {
    const navigate = useNavigate();
    const { search } = useOutletContext();

    const [notes, setNotes] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("All");
    const [loading, setLoading] = useState(true);

    const fetchNotes = useCallback(async () => {
        try {
            const res = await notesAPI.getAll({
                shared: "false",
                ...(search ? { search } : {}),
            });
            setNotes(res.data);
        } catch {
            // Handled via empty state
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        let cancelled = false;
        notesAPI
            .getAll({
                shared: "false",
                ...(search ? { search } : {}),
            })
            .then((res) => {
                if (!cancelled) setNotes(res.data);
            })
            .catch(() => {
                // Handled via empty state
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
        fetchNotes();
    };

    const handleDelete = async (note) => {
        await notesAPI.moveToTrash(note._id);
        fetchNotes();
    };

    const filteredNotes =
        selectedCategory === "All"
            ? notes
            : notes.filter((n) => n.category === selectedCategory);

    return (
        <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                        My Notes
                    </h1>
                    <p className="mt-1.5 text-slate-500">
                        Create, organize, and manage your personal notes.
                    </p>
                </div>

                <button
                    onClick={() => navigate("/notes/new")}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:from-blue-700 hover:to-indigo-700"
                >
                    <Plus size={18} />
                    Create Note
                </button>
            </div>

            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((category) => (
                        <button
                            key={category}
                            onClick={() => setSelectedCategory(category)}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                                selectedCategory === category
                                    ? "bg-blue-600 text-white shadow-xs"
                                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            {category}
                        </button>
                    ))}
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-500">
                    <Search size={16} />
                    {filteredNotes.length} {filteredNotes.length === 1 ? "note" : "notes"} found
                </div>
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
            ) : filteredNotes.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {filteredNotes.map((note) => (
                        <NoteCard
                            key={note._id}
                            note={note}
                            onPinToggle={handlePinToggle}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                    <h3 className="text-lg font-semibold text-slate-700">
                        No notes found
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                        Create your first note or try another category/search.
                    </p>
                </div>
            )}
        </div>
    );
}

export default Notes;
