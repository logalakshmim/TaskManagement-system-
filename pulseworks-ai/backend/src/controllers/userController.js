import mongoose from "mongoose";
import User from "../models/User.js";

export const getUsers = async (req, res, next) => {
    try {
        const users = await User.find({ isActive: true })
            .select("_id name email role isActive")
            .sort({ name: 1 });

        res.status(200).json({ users });
    } catch (error) {
        next(error);
    }
};

export const updateUser = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "Invalid user id" });
        }

        const allowedUpdates = {};
        if (Object.prototype.hasOwnProperty.call(req.body, "role")) {
            if (!["admin", "member"].includes(req.body.role)) {
                return res.status(400).json({ message: "Invalid role" });
            }
            allowedUpdates.role = req.body.role;
        }
        if (Object.prototype.hasOwnProperty.call(req.body, "isActive")) {
            if (typeof req.body.isActive !== "boolean") {
                return res.status(400).json({ message: "isActive must be a boolean" });
            }
            allowedUpdates.isActive = req.body.isActive;
        }

        if (Object.keys(allowedUpdates).length === 0) {
            return res.status(400).json({ message: "No valid fields supplied" });
        }

        const user = await User.findByIdAndUpdate(
            id,
            allowedUpdates,
            { new: true, runValidators: true }
        ).select("_id name email role isActive");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({
            success: true,
            message: "User updated successfully",
            user
        });
    } catch (error) {
        next(error);
    }
};