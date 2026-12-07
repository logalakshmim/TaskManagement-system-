import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import { getMessages, sendMessage } from "../controllers/chatController.js";

const router = express.Router();

router.use(authMiddleware);
router.get("/messages", getMessages);
router.post("/messages", sendMessage);

export default router;