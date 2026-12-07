import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";

import http from "node:http";
import { Server } from "socket.io";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import socketHandler from "./sockets/socketHandler.js";

import errorMiddleware from "./middleware/errorMiddleware.js";

dotenv.config();

const app = express();

const server = http.createServer(app);


// DATABASE
await connectDB();


// MIDDLEWARE
app.use(helmet());

app.use(cors({
    origin: process.env.CLIENT_URL,
    credentials: true
}));

app.use(express.json({ limit: "1mb" }));

app.use(cookieParser());


// RATE LIMIT
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
        message: "Too many requests. Try again later."
    }
});

app.use("/api", limiter);


// SOCKET.IO
const io = new Server(server, {
    cors: {
        origin: process.env.CLIENT_URL,
        methods: ["GET", "POST"],
        credentials: true
    }
});

app.set("io", io);
socketHandler(io);


// TEST ROUTE
app.get("/", (req, res) => {

    res.send("Welcome to PulseWorks AI Backend");

});


// AUTH ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/notifications", notificationRoutes);


// ERROR HANDLING
app.use(errorMiddleware);


// SERVER
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {

    console.log(`Server running on port ${PORT}`);

});