import mongoose from "mongoose";

export const playerPositions = ["PG", "SG", "SF", "PF", "C"];

const UserSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
    },
    passwordHash: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ["player", "coach"],
        default: "player",
    },
    familyName: {
        type: String,
        trim: true,
        maxlength: 100,
    },
    givenName: {
        type: String,
        trim: true,
        maxlength: 100,
    },
    fullName: {
        type: String,
        trim: true,
        maxlength: 201,
    },
    birthMonth: {
        type: String,
        select: false,
    },
    avatarImage: {
        type: String,
        select: false,
    },
    jerseyNumber: {
        type: String,
        match: /^\d{1,2}$/,
    },
    position: {
        type: String,
        enum: playerPositions,
    },
    heightCm: {
        type: Number,
        min: 100,
        max: 250,
    },
});

export const User = mongoose.model("User", UserSchema);
