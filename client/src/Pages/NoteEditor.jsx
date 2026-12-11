import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
    ArrowLeft,
    Bold,
    Italic,
    List,
    ListOrdered,
    Heading2,
    Save,
    Users,
    Pin,
    X,
    CheckCircle2,
    Loader2,
} from "lucide-react";
import { notesAPI } from "../services/api";

const COLOR_OPTIONS = [
    { name: "blue", dot: "bg-blue-500" },
    { name: "purple", dot: "bg-purple-500" },
    { name: "green", dot: "bg-emerald-500" },
    { name: "orange", dot: "bg-amber-500" },
];

function NoteEditor() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("Personal");
    const [color, setColor] = useState("blue");
    const [pinned, setPinned] = useState(false);
    const [sharedWith, setSharedWith] = useState([]);
    const [loadingNote, setLoadingNote] = useState(Boolean(id));
    const [saving, setSaving] = useState(false);
    const [feedback, setFeedback] = useState({ type: "", message: "" });

    const [shareOpen, setShareOpen] = useState(false);
    const [shareEmail, setShareEmail] = useState("");
    const [sharing, setSharing] = useState(false);

    const editor = useEditor({
        extensions: [StarterKit],
        content: "<p>Start writing your ideas here...</p>",
        editorProps: {
            attributes: {
                class: "min-h-[340px] p-5 outline-none",
            },
        },
    });

    useEffect(() => {
        if (!id || !editor) return;

        let cancelled = false;
        notesAPI
            .getById(id)
            .then((res) => {
                if (cancelled) return;
                const note = res.data;
                setTitle(note.title || "");
                setCategory(note.category || "Personal");
                setColor(note.color || "blue");
                setPinned(Boolean(note.pinned));
                setSharedWith(note.sharedWith || []);
                editor.commands.setContent(note.content || "<p></p>");
            })
            .catch((err) => {
                if (cancelled) return;
                setFeedback({
                    type: "error",
                    message: err.response?.data?.message || "Failed to load note.",
                });
            })
            .finally(() => {
                if (!cancelled) setLoadingNote(false);
            });

        return () => {
            cancelled = true;
        };
    }, [id, editor]);

    const saveNote = async () => {
        if (!title.trim()) {
            setFeedback({ type: "error", message: "Please enter a note title." });
            return;
        }

        setSaving(true);
        setFeedback({ type: "", message: "" });

        try {
            const payload = {
                title: title.trim(),
                content: editor.getHTML(),
                category,
                color,
                pinned,
            };

            if (id) {
                await notesAPI.update(id, payload);
                setFeedback({ type: "success", message: "Note saved!" });
            } else {
                const res = await notesAPI.create(payload);
                navigate(`/notes/${res.data._id}`, { replace: true });
                setFeedback({ type: "success", message: "Note created!" });
            }
        } catch (err) {
            setFeedback({
                type: "error",
                message: err.response?.data?.message || "Failed to save note.",
            });
        } finally {
            setSaving(false);
        }
    };

    const handleShareSubmit = async (e) => {
        e.preventDefault();
        if (!id || !shareEmail.trim()) return;

        setSharing(true);
        setFeedback({ type: "", message: "" });
        try {
            const res = await notesAPI.share(id, { email: shareEmail.trim() });
            setSharedWith(res.data.sharedWith || []);
            setShareEmail("");
            setFeedback({ type: "success", message: "Collaborator added." });
        } catch (err) {
            setFeedback({
                type: "error",
                message: err.response?.data?.message || "Unable to share note.",
            });
        } finally {
            setSharing(false);
        }
    };

    const handleRemoveCollaborator = async (email) => {
        if (!id) return;
        const res = await notesAPI.share(id, { email, action: "remove" });
        setSharedWith(res.data.sharedWith || []);
    };

    if (!editor || loadingNote) {
        return (
            <div className="mx-auto max-w-5xl py-16 text-center">
                <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
            </div>
        );
    }

    const toolbarBtnClass = (active) =>
        `rounded-lg p-2 transition ${
            active
                ? "bg-blue-100 text-blue-700"
                : "text-slate-600 hover:bg-slate-100"
        }`;

    return (
        <div className="mx-auto max-w-5xl">
            <button
                onClick={() => navigate("/notes")}
                className="mb-5 flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600"
            >
                <ArrowLeft size={17} />
                Back to Notes
            </button>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs md:p-8">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            {id ? "Edit Note" : "Create New Note"}
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Write and organize your thoughts.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setPinned((p) => !p)}
                            className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
                                pinned
                                    ? "border-amber-200 bg-amber-50 text-amber-700"
                                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                            }`}
                        >
                            <Pin size={16} />
                            {pinned ? "Pinned" : "Pin"}
                        </button>

                        {id && (
                            <button
                                type="button"
                                onClick={() => setShareOpen(true)}
                                className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                            >
                                <Users size={16} />
                                Share{sharedWith.length > 0 ? ` (${sharedWith.length})` : ""}
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={saveNote}
                            disabled={saving}
                            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:from-blue-700 hover:to-indigo-700 disabled:opacity-60"
                        >
                            {saving ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : (
                                <Save size={16} />
                            )}
                            {saving ? "Saving..." : "Save"}
                        </button>
                    </div>
                </div>

                {feedback.message && (
                    <div
                        className={`mb-5 flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm ${
                            feedback.type === "success"
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                : "border-red-200 bg-red-50 text-red-700"
                        }`}
                    >
                        {feedback.type === "success" && <CheckCircle2 size={16} />}
                        {feedback.message}
                    </div>
                )}

                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter your note title..."
                    className="mb-5 w-full border-b border-slate-200 pb-4 text-2xl font-bold text-slate-900 outline-none placeholder:text-slate-300 focus:border-blue-500"
                />

                <div className="mb-5 flex flex-wrap items-center gap-6">
                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Category
                        </label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 outline-none focus:border-blue-500"
                        >
                            <option>Personal</option>
                            <option>Education</option>
                            <option>Development</option>
                            <option>Team Work</option>
                            <option>Business</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Color Tag
                        </label>
                        <div className="flex items-center gap-2 py-1">
                            {COLOR_OPTIONS.map((c) => (
                                <button
                                    key={c.name}
                                    type="button"
                                    onClick={() => setColor(c.name)}
                                    aria-label={`Select ${c.name} color`}
                                    className={`h-6 w-6 rounded-full ${c.dot} transition ${
                                        color === c.name
                                            ? "ring-2 ring-slate-900 ring-offset-2"
                                            : "opacity-60 hover:opacity-100"
                                    }`}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Editor Toolbar */}
                <div className="flex flex-wrap gap-1.5 border-y border-slate-200 py-2.5">
                    <button
                        type="button"
                        onClick={() => editor.chain().focus().toggleBold().run()}
                        className={toolbarBtnClass(editor.isActive("bold"))}
                        title="Bold"
                    >
                        <Bold size={18} />
                    </button>

                    <button
                        type="button"
                        onClick={() => editor.chain().focus().toggleItalic().run()}
                        className={toolbarBtnClass(editor.isActive("italic"))}
                        title="Italic"
                    >
                        <Italic size={18} />
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            editor.chain().focus().toggleHeading({ level: 2 }).run()
                        }
                        className={toolbarBtnClass(
                            editor.isActive("heading", { level: 2 })
                        )}
                        title="Heading"
                    >
                        <Heading2 size={18} />
                    </button>

                    <button
                        type="button"
                        onClick={() => editor.chain().focus().toggleBulletList().run()}
                        className={toolbarBtnClass(editor.isActive("bulletList"))}
                        title="Bullet list"
                    >
                        <List size={18} />
                    </button>

                    <button
                        type="button"
                        onClick={() => editor.chain().focus().toggleOrderedList().run()}
                        className={toolbarBtnClass(editor.isActive("orderedList"))}
                        title="Numbered list"
                    >
                        <ListOrdered size={18} />
                    </button>
                </div>

                <EditorContent editor={editor} />

                <div className="mt-4 border-t border-slate-100 pt-4 text-xs text-slate-400">
                    NoteSphere Editor · Saved to MongoDB Atlas
                </div>
            </div>

            {/* Share Modal */}
            {shareOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-bold text-slate-900">
                                Share Note
                            </h3>
                            <button
                                onClick={() => setShareOpen(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <form onSubmit={handleShareSubmit} className="mb-4 flex gap-2">
                            <input
                                type="email"
                                required
                                value={shareEmail}
                                onChange={(e) => setShareEmail(e.target.value)}
                                placeholder="Collaborator's email..."
                                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-blue-500"
                            />
                            <button
                                type="submit"
                                disabled={sharing}
                                className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                            >
                                {sharing ? "Adding..." : "Share"}
                            </button>
                        </form>

                        {sharedWith.length > 0 ? (
                            <div className="space-y-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                    Shared With
                                </p>
                                {sharedWith.map((collab) => (
                                    <div
                                        key={collab._id}
                                        className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm"
                                    >
                                        <div>
                                            <p className="font-medium text-slate-800">
                                                {collab.name}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {collab.email}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleRemoveCollaborator(collab.email)}
                                            className="text-xs font-medium text-red-600 hover:underline"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-slate-500">
                                Not shared with anyone yet.
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default NoteEditor;
