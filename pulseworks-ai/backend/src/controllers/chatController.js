import { GoogleGenerativeAI } from "@google/generative-ai";
import Message from "../models/Message.js";

export const getMessages = async (req, res, next) => {
    try {
        const messages = await Message.find({
            $or: [
                { conversationOwner: req.user._id },
                {
                    conversationOwner: { $exists: false },
                    sender: req.user._id
                }
            ]
        })
            .populate("sender", "name email role")
            .sort({ createdAt: 1 })
            .limit(200);

        res.status(200).json({ messages });
    } catch (error) {
        next(error);
    }
};

export const sendMessage = async (req, res, next) => {
    try {
        const content =
            typeof req.body.message === "string"
                ? req.body.message.trim()
                : typeof req.body.content === "string"
                    ? req.body.content.trim()
                    : "";

        if (!content) {
            return res.status(400).json({ message: "Message cannot be empty" });
        }

        if (content.length > 2000) {
            return res.status(400).json({ message: "Message cannot exceed 2000 characters" });
        }

        if (!process.env.GEMINI_API_KEY) {
            return res.status(503).json({
                message: "AI chat is unavailable because GEMINI_API_KEY is not configured"
            });
        }

        const earlierMessages = await Message.find({
            conversationOwner: req.user._id
        })
            .sort({ createdAt: -1 })
            .limit(20)
            .lean();

        const userMessage = await Message.create({
            sender: req.user._id,
            senderType: "user",
            conversationOwner: req.user._id,
            message: content
        });

        await userMessage.populate("sender", "name email role");

        const io = req.app.get("io");
        const room = `user:${req.user._id}`;
        io.to(room).emit("message:new", userMessage);

        const contents = earlierMessages
            .reverse()
            .map(message => ({
                role: message.senderType === "assistant" ? "model" : "user",
                parts: [{ text: message.message }]
            }));
        contents.push({
            role: "user",
            parts: [{ text: content }]
        });

        let replyText;
        try {
            const model = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
                .getGenerativeModel({
                    model: "gemini-3.5-flash-lite",
                    systemInstruction:
                        "You are PulseWorks AI, a helpful, friendly assistant in a team's work chat. " +
                        "Answer the user's latest message clearly and naturally. Keep replies concise unless they ask for detail."
                });
            const result = await model.generateContent({ contents });
            replyText = result.response.text().trim();
        } catch (error) {
            error.statusCode = 502;
            error.message = "AI could not generate a reply. Check the Gemini API key and try again.";
            return next(error);
        }

        if (!replyText) {
            return res.status(502).json({
                message: "AI returned an empty reply. Please try again."
            });
        }

        const assistantMessage = await Message.create({
            senderType: "assistant",
            conversationOwner: req.user._id,
            message: replyText
        });

        await assistantMessage.populate("sender", "name email role");
        io.to(room).emit("message:new", assistantMessage);

        res.status(201).json({
            success: true,
            messages: [userMessage, assistantMessage]
        });
    } catch (error) {
        next(error);
    }
};