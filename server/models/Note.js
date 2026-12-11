const mongoose = require("mongoose");

const NOTE_CATEGORIES = [
    "Personal",
    "Education",
    "Development",
    "Team Work",
    "Business",
];

const NOTE_COLORS = ["blue", "purple", "green", "orange"];

const noteSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        title: {
            type: String,
            required: [true, "Note title is required"],
            trim: true,
        },
        content: {
            type: String,
            default: "",
        },
        category: {
            type: String,
            enum: NOTE_CATEGORIES,
            default: "Personal",
        },
        color: {
            type: String,
            enum: NOTE_COLORS,
            default: "blue",
        },
        pinned: {
            type: Boolean,
            default: false,
        },
        shared: {
            type: Boolean,
            default: false,
        },
        sharedWith: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User",
            },
        ],
        isDeleted: {
            type: Boolean,
            default: false,
            index: true,
        },
        deletedAt: {
            type: Date,
            default: null,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Note", noteSchema);
