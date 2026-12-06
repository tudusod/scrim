import mongoose, { mongo } from "mongoose";

const UserSchema = new mongoose.Schema({
    email: {type: String, required: true, unique: true},
    passwordHash: {type: String, required: true}, 
    role: { type: String, enum: ["player", "coach"], default: "player" },
});

export const User = mongoose.model("User", UserSchema);
