import mongoose from "mongoose";

const teamSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        school: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
        },
        schoolLogo: {
            type: String,
            select: false,
        },
        coachId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
    },
    { timestamps: true }
);

teamSchema.index({ name: 1, _id: 1 });

export const Team = mongoose.model("Team", teamSchema);
