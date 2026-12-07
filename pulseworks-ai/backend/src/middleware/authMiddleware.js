import jwt from "jsonwebtoken";
import User from "../models/User.js";

const authMiddleware = async (req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            message: "Unauthorized. Please login."
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }

    const user = await User.findById(decoded.id).select("-password");

    if (!user?.isActive) {
        return res.status(401).json({
            message: "User not found or account inactive"
        });
    }

    req.user = user;
    next();
};

export default authMiddleware;