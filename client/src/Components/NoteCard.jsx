import { useNavigate } from "react-router-dom";
import { Pin, Users, FileText, Trash2 } from "lucide-react";

const colorStyles = {
    blue: "bg-blue-50 border-blue-100 text-blue-600",
    purple: "bg-purple-50 border-purple-100 text-purple-600",
    green: "bg-emerald-50 border-emerald-100 text-emerald-600",
    orange: "bg-amber-50 border-amber-100 text-amber-600",
};

const stripHtml = (html = "") =>
    html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

const formatDate = (dateString) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
    });
};

function NoteCard({ note, onPinToggle, onDelete }) {
    const navigate = useNavigate();
    const noteId = note._id || note.id;
    const previewText = stripHtml(note.content) || "No content yet...";
    const displayDate = note.date || formatDate(note.updatedAt || note.createdAt);
    const badgeClass = colorStyles[note.color] || colorStyles.blue;

    return (
        <div
            onClick={() => navigate(`/notes/${noteId}`)}
            className="group flex cursor-pointer flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg hover:shadow-slate-200/60"
        >
            <div>
                <div className="mb-4 flex items-center justify-between">
                    <div className={`rounded-xl border p-2.5 ${badgeClass}`}>
                        <FileText size={20} />
                    </div>

                    <div className="flex items-center gap-1.5">
                        {note.shared && (
                            <span
                                title="Shared note"
                                className="rounded-lg bg-purple-50 p-1.5 text-purple-600"
                            >
                                <Users size={15} />
                            </span>
                        )}

                        {onPinToggle && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onPinToggle(note);
                                }}
                                title={note.pinned ? "Unpin note" : "Pin note"}
                                className={`rounded-lg p-1.5 transition ${
                                    note.pinned
                                        ? "bg-amber-50 text-amber-600"
                                        : "text-slate-400 opacity-0 hover:bg-slate-100 hover:text-slate-600 group-hover:opacity-100"
                                }`}
                            >
                                <Pin size={15} />
                            </button>
                        )}

                        {onDelete && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete(note);
                                }}
                                title="Move to trash"
                                className="rounded-lg p-1.5 text-slate-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
                            >
                                <Trash2 size={15} />
                            </button>
                        )}
                    </div>
                </div>

                <h3 className="mb-2 line-clamp-1 text-lg font-semibold text-slate-900 group-hover:text-blue-700">
                    {note.title}
                </h3>

                <p className="mb-5 line-clamp-2 min-h-11 text-sm leading-relaxed text-slate-500">
                    {previewText}
                </p>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-3.5">
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    {note.category || "Personal"}
                </span>

                <span className="text-xs text-slate-400">{displayDate}</span>
            </div>
        </div>
    );
}

export default NoteCard;
