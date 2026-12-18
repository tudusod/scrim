import mongoose from "mongoose";

const invitationSchema = new mongoose.Schema({
    teamId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Team",
        required: true,
        index: true,
    },
    email: {
        type: String,
        required: true,
    },
    name: {
        type: String,
        trim: true,
        maxlength: 100,
    },
    tokenHash: {
        type: String,
        required: true,
        unique: true,
    },
    expiresAt: {
        type: Date,
        required: true,
    },
    usedAt: {
        type: Date,
        default: null,
    },
    usedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        index: true,
    },
});

export const Invitation = mongoose.model("Invitation", invitationSchema);
