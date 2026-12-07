import express from "express";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";
import { getUsers, updateUser } from "../controllers/userController.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getUsers);
router.patch("/:id", roleMiddleware("admin"), updateUser);

export default router;