import jwt from "jsonwebtoken";

export default function socketHandler(io) {
    io.on("connection", (socket) => {
        const cookieHeader = socket.handshake.headers.cookie || "";
        const token = cookieHeader
            .split(";")
            .map(cookie => cookie.trim())
            .find(cookie => cookie.startsWith("token="))
            ?.slice("token=".length);

        if (token) {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                socket.join(`user:${decoded.id}`);
            } catch {
                socket.disconnect(true);
                return;
            }
        } else {
            socket.disconnect(true);
            return;
        }

        socket.on("disconnect", () => {});
    });
}