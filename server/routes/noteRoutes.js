const express = require("express");
const {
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
} = require("../controllers/noteController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/", getNotes);
router.post("/", createNote);
router.get("/shared", getSharedNotes);
router.get("/stats", getNoteStats);
router.get("/trash", getTrashNotes);

router.get("/:id", getNoteById);
router.put("/:id", updateNote);
router.patch("/:id/share", shareNote);
router.delete("/:id", trashNote);
router.patch("/:id/restore", restoreNote);
router.delete("/:id/permanent", permanentDeleteNote);

module.exports = router;
