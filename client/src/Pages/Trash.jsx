import { useEffect, useState } from "react";
import { Trash2, RotateCcw, XCircle } from "lucide-react";
import { notesAPI } from "../services/api";

function Trash() {
    const [deletedNotes, setDeletedNotes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        notesAPI
            .getTrash()
            .then((res) => {
                if (!cancelled) setDeletedNotes(res.data);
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
    }, []);

    const handleRestore = async (id) => {
        await notesAPI.restore(id);
        setDeletedNotes((prev) => prev.filter((n) => n._id !== id));
    };

    const handlePermanentDelete = async (id) => {
        await notesAPI.permanentDelete(id);
        setDeletedNotes((prev) => prev.filter((n) => n._id !== id));
    };

    return (
        <div className="mx-auto max-w-7xl">
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                    Trash
                </h1>
                <p className="mt-1.5 text-slate-500">
                    Restore deleted notes or remove them permanently.
                </p>
            </div>

            {loading ? (
                <div className="space-y-3">
                    {[1, 2].map((item) => (
                        <div
                            key={item}
                            className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white"
                        />
                    ))}
                </div>
            ) : deletedNotes.length > 0 ? (
                <div className="space-y-3">
                    {deletedNotes.map((note) => (
                        <div
                            key={note._id}
                            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs"
                        >
                            <div className="flex items-center gap-3.5">
                                <div className="rounded-xl bg-red-50 p-3 text-red-500">
                                    <Trash2 size={20} />
                                </div>

                                <div>
                                    <h3 className="font-semibold text-slate-900">
                                        {note.title}
                                    </h3>

                                    <p className="mt-1 text-xs text-slate-400">
                                        Deleted on{" "}
                                        {new Date(note.deletedAt || note.updatedAt).toLocaleDateString(
                                            "en-US",
                                            { month: "short", day: "2-digit", year: "numeric" }
                                        )}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handleRestore(note._id)}
                                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-blue-600 transition hover:bg-blue-50"
                                >
                                    <RotateCcw size={15} />
                                    Restore
                                </button>

                                <button
                                    onClick={() => handlePermanentDelete(note._id)}
                                    className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/70 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100"
                                >
                                    <XCircle size={15} />
                                    Delete Forever
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                    <h3 className="text-lg font-semibold text-slate-700">
                        Trash is empty
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                        Deleted notes will appear here so you can restore them anytime.
                    </p>
                </div>
            )}
        </div>
    );
}

export default Trash;
