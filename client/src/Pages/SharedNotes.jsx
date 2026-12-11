import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Users } from "lucide-react";

import { notesAPI } from "../services/api";
import NoteCard from "../Components/NoteCard";

function SharedNotes() {
    const { search } = useOutletContext();
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;
        notesAPI
            .getShared(search ? { search } : undefined)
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

    return (
        <div className="mx-auto max-w-7xl">
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                    Shared Notes
                </h1>
                <p className="mt-1.5 text-slate-500">
                    Notes shared with you and your teammates.
                </p>
            </div>

            <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
                <Users size={17} />
                {notes.length} shared {notes.length === 1 ? "note" : "notes"}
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
                    {notes.map((note) => (
                        <NoteCard key={note._id} note={note} />
                    ))}
                </div>
            ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                    <h3 className="text-lg font-semibold text-slate-700">
                        No shared notes found
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">
                        Open any note and click Share to collaborate with teammates.
                    </p>
                </div>
            )}
        </div>
    );
}

export default SharedNotes;
