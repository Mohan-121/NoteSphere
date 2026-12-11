const Note = require("../models/Note");
const User = require("../models/User");

const isOwner = (note, userId) => note.user.toString() === userId.toString();

const canAccessNote = (note, userId) =>
    isOwner(note, userId) ||
    note.sharedWith.some((id) => id.toString() === userId.toString());

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildSearchFilter = (search) => {
    if (!search || !search.trim()) return {};
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    return {
        $or: [{ title: regex }, { content: regex }, { category: regex }],
    };
};

const findAccessibleNote = async (noteId, userId, res, { requireOwner = false, includeDeleted = false } = {}) => {
    const note = await Note.findById(noteId);
    if (!note || (!includeDeleted && note.isDeleted)) {
        res.status(404);
        throw new Error("Note not found");
    }

    const allowed = requireOwner
        ? isOwner(note, userId)
        : canAccessNote(note, userId);

    if (!allowed) {
        res.status(403);
        throw new Error("You do not have permission to access this note");
    }

    return note;
};

const getNotes = async (req, res) => {
    const { search, shared } = req.query;
    const filter = {
        user: req.user._id,
        isDeleted: false,
        ...buildSearchFilter(search),
    };

    if (shared === "true") filter.shared = true;
    if (shared === "false") filter.shared = false;

    const notes = await Note.find(filter)
        .populate("user", "name email")
        .sort({ pinned: -1, updatedAt: -1 });

    res.json(notes);
};

const getSharedNotes = async (req, res) => {
    const { search } = req.query;
    const filter = {
        isDeleted: false,
        $or: [
            { user: req.user._id, shared: true },
            { sharedWith: req.user._id },
        ],
        ...buildSearchFilter(search),
    };

    const notes = await Note.find(filter)
        .populate("user", "name email")
        .populate("sharedWith", "name email")
        .sort({ updatedAt: -1 });

    res.json(notes);
};

const getNoteStats = async (req, res) => {
    const baseFilter = { user: req.user._id, isDeleted: false };
    const [total, shared, pinned] = await Promise.all([
        Note.countDocuments(baseFilter),
        Note.countDocuments({
            isDeleted: false,
            $or: [
                { user: req.user._id, shared: true },
                { sharedWith: req.user._id },
            ],
        }),
        Note.countDocuments({ ...baseFilter, pinned: true }),
    ]);

    res.json({ total, shared, pinned, recent: total });
};

const getTrashNotes = async (req, res) => {
    const notes = await Note.find({
        user: req.user._id,
        isDeleted: true,
    }).sort({ deletedAt: -1 });

    res.json(notes);
};

const getNoteById = async (req, res) => {
    const note = await findAccessibleNote(req.params.id, req.user._id, res);
    await note.populate([
        { path: "user", select: "name email" },
        { path: "sharedWith", select: "name email" },
    ]);
    res.json(note);
};

const createNote = async (req, res) => {
    const { title, content, category, color, pinned } = req.body;

    if (!title || !title.trim()) {
        res.status(400);
        throw new Error("Note title is required");
    }

    const note = await Note.create({
        user: req.user._id,
        title: title.trim(),
        content: content || "",
        category,
        color,
        pinned: Boolean(pinned),
    });

    res.status(201).json(note);
};

const updateNote = async (req, res) => {
    const note = await findAccessibleNote(req.params.id, req.user._id, res);
    const { title, content, category, color, pinned, shared } = req.body;

    if (title !== undefined) {
        if (!title.trim()) {
            res.status(400);
            throw new Error("Note title cannot be empty");
        }
        note.title = title.trim();
    }
    if (content !== undefined) note.content = content;
    if (category !== undefined) note.category = category;
    if (color !== undefined) note.color = color;
    if (pinned !== undefined) note.pinned = Boolean(pinned);
    if (shared !== undefined && isOwner(note, req.user._id)) {
        note.shared = Boolean(shared);
    }

    const updatedNote = await note.save();
    res.json(updatedNote);
};

const shareNote = async (req, res) => {
    const note = await findAccessibleNote(req.params.id, req.user._id, res, {
        requireOwner: true,
    });
    const { email, action = "add" } = req.body;

    if (!email) {
        res.status(400);
        throw new Error("Collaborator email is required");
    }

    const collaborator = await User.findOne({
        email: email.trim().toLowerCase(),
    });
    if (!collaborator) {
        res.status(404);
        throw new Error("No user found with that email");
    }

    if (collaborator._id.toString() === req.user._id.toString()) {
        res.status(400);
        throw new Error("You cannot share a note with yourself");
    }

    if (action === "remove") {
        note.sharedWith = note.sharedWith.filter(
            (id) => id.toString() !== collaborator._id.toString()
        );
        note.shared = note.sharedWith.length > 0;
    } else {
        const alreadyShared = note.sharedWith.some(
            (id) => id.toString() === collaborator._id.toString()
        );
        if (!alreadyShared) {
            note.sharedWith.push(collaborator._id);
        }
        note.shared = true;
    }

    await note.save();
    await note.populate("sharedWith", "name email");
    res.json(note);
};

const trashNote = async (req, res) => {
    const note = await findAccessibleNote(req.params.id, req.user._id, res, {
        requireOwner: true,
    });

    note.isDeleted = true;
    note.deletedAt = new Date();
    await note.save();

    res.json({ message: "Note moved to trash", note });
};

const restoreNote = async (req, res) => {
    const note = await findAccessibleNote(req.params.id, req.user._id, res, {
        requireOwner: true,
        includeDeleted: true,
    });

    if (!note.isDeleted) {
        res.status(400);
        throw new Error("Note is not in trash");
    }

    note.isDeleted = false;
    note.deletedAt = null;
    await note.save();

    res.json({ message: "Note restored", note });
};

const permanentDeleteNote = async (req, res) => {
    const note = await findAccessibleNote(req.params.id, req.user._id, res, {
        requireOwner: true,
        includeDeleted: true,
    });

    await note.deleteOne();
    res.json({ message: "Note permanently deleted" });
};

module.exports = {
    getNotes,
    getSharedNotes,
    getNoteStats,
    getTrashNotes,
    getNoteById,
    createNote,
    updateNote,
    shareNote,
    trashNote,
    restoreNote,
    permanentDeleteNote,
};
