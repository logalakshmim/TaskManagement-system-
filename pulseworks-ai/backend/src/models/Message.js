import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
    {
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: function () {
                return this.senderType !== "assistant";
            }
        },
        conversationOwner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        senderType: {
            type: String,
            enum: ["user", "assistant"],
            default: "user"
        },
        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        }
    },
    { timestamps: true }
);

messageSchema.index({ conversationOwner: 1, createdAt: 1 });

export default mongoose.model("Message", messageSchema);