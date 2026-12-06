import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    email: {type: String, required: true, unique: true},
    passwordHash: {type: String, required: true}, 
    role: { type: String, enum: ["player", "coach"], default: "player" },
    familyName: { type: String, trim: true, maxlength: 100 },
    givenName: { type: String, trim: true, maxlength: 100 },
    fullName: { type: String, trim: true, maxlength: 201 },
    birthMonth: { type: String, select: false },
});

export const User = mongoose.model("User", UserSchema);
