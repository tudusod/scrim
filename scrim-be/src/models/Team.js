import mongoose from "mongoose";

const teamSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  school: { type: String, required: true, trim: true, maxlength: 120 },
  coachId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
}, { timestamps: true });

export const Team = mongoose.model("Team", teamSchema);
