import mongoose from "mongoose";
import Task from "../models/Task.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";

const publicTaskQuery = () =>
    Task.find()
        .populate("assignedTo", "name email role")
        .populate("createdBy", "name email role")
        .sort({ createdAt: -1 });

export const getTasks = async (req, res, next) => {
    try {
        let tasks;

        if (req.user.role === "admin") {
            tasks = await publicTaskQuery();
        } else {
            tasks = await Task.find({
                $or: [
                    { assignedTo: req.user._id },
                    { createdBy: req.user._id }
                ]
            })
                .populate("assignedTo", "name email role")
                .populate("createdBy", "name email role")
                .sort({ createdAt: -1 });
        }

        res.status(200).json({ tasks });
    } catch (error) {
        next(error);
    }
};

export const getTaskById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "Invalid task id" });
        }

        const task = await Task.findById(id)
            .populate("assignedTo", "name email role")
            .populate("createdBy", "name email role");

        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        const canView =
            req.user.role === "admin" ||
            task.assignedTo?._id?.equals(req.user._id) ||
            task.createdBy?._id?.equals(req.user._id);

        if (!canView) {
            return res.status(403).json({ message: "Access denied" });
        }

        res.status(200).json({ task });
    } catch (error) {
        next(error);
    }
};

export const createTask = async (req, res, next) => {
    try {
        const { title, description, priority, status, dueDate, assignedTo } = req.body;

        if (!title?.trim() || !description?.trim() || !dueDate || !assignedTo) {
            return res.status(400).json({
                message: "Title, description, due date, and assigned user are required"
            });
        }

        if (!mongoose.isValidObjectId(assignedTo)) {
            return res.status(400).json({ message: "Invalid assigned user" });
        }

        const assignee = await User.findOne({ _id: assignedTo, isActive: true });
        if (!assignee) {
            return res.status(400).json({ message: "Assigned user not found or inactive" });
        }

        const parsedDueDate = new Date(dueDate);
        if (Number.isNaN(parsedDueDate.getTime())) {
            return res.status(400).json({ message: "Invalid due date" });
        }

        const task = await Task.create({
            title: title.trim(),
            description: description.trim(),
            priority,
            status,
            dueDate: parsedDueDate,
            assignedTo,
            createdBy: req.user._id
        });

        await task.populate([
            { path: "assignedTo", select: "name email role" },
            { path: "createdBy", select: "name email role" }
        ]);

        if (!assignee._id.equals(req.user._id)) {
            const notification = await Notification.create({
                recipient: assignee._id,
                title: "New task assigned",
                message: `You were assigned to "${task.title}"`,
                type: "task"
            });

            req.app.get("io").to(`user:${assignee._id}`).emit(
                "notification:new",
                notification
            );
        }

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            task
        });
    } catch (error) {
        next(error);
    }
};

export const updateTask = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "Invalid task id" });
        }

        const task = await Task.findById(id);
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        const canModify =
            req.user.role === "admin" ||
            task.createdBy.equals(req.user._id);

        if (!canModify) {
            return res.status(403).json({ message: "Access denied" });
        }

        if (req.body.assignedTo) {
            if (!mongoose.isValidObjectId(req.body.assignedTo)) {
                return res.status(400).json({ message: "Invalid assigned user" });
            }

            const assignee = await User.findOne({
                _id: req.body.assignedTo,
                isActive: true
            });
            if (!assignee) {
                return res.status(400).json({ message: "Assigned user not found or inactive" });
            }
        }

        if (req.body.dueDate) {
            const parsedDueDate = new Date(req.body.dueDate);
            if (Number.isNaN(parsedDueDate.getTime())) {
                return res.status(400).json({ message: "Invalid due date" });
            }
            req.body.dueDate = parsedDueDate;
        }

        const updatedTask = await Task.findByIdAndUpdate(
            id,
            req.body,
            { new: true, runValidators: true }
        )
            .populate("assignedTo", "name email role")
            .populate("createdBy", "name email role");

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task: updatedTask
        });
    } catch (error) {
        next(error);
    }
};

export const deleteTask = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ message: "Invalid task id" });
        }

        const task = await Task.findById(id);
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        const canDelete =
            req.user.role === "admin" ||
            task.createdBy.equals(req.user._id);

        if (!canDelete) {
            return res.status(403).json({ message: "Access denied" });
        }

        await task.deleteOne();
        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });
    } catch (error) {
        next(error);
    }
};