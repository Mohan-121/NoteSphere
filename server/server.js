const http = require("http");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { Server } = require("socket.io");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const noteRoutes = require("./routes/noteRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

dotenv.config();

const app = express();
const server = http.createServer(app);

const allowedOrigin = process.env.CLIENT_URL || "*";

const io = new Server(server, {
    cors: {
        origin: allowedOrigin,
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    },
});

// Middleware
app.use(cors({ origin: allowedOrigin }));
app.use(express.json());

// Health & API routes
app.get("/", (req, res) => {
    res.send("Welcome to NoteSphere API");
});

app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);

// Real-time note collaboration
io.on("connection", (socket) => {
    socket.on("join-note", (noteId) => {
        if (noteId) socket.join(`note:${noteId}`);
    });

    socket.on("note-update", ({ noteId, title, content }) => {
        if (noteId) {
            socket.to(`note:${noteId}`).emit("note-updated", { title, content });
        }
    });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

// Database and server startup
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
