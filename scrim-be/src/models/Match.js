import mongoose from "mongoose";

const { Schema } = mongoose;
const teamFields = {
    teamId: {
        type: Schema.Types.ObjectId,
        required: true,
    },
    teamName: {
        type: String,
        required: true,
    },
};

const requestSchema = new Schema({
    ...teamFields,
    startsAt: {
        type: Date,
        required: true,
    },
    venue: {
        type: String,
        required: true,
    },
});

const matchSchema = new Schema(
    {
        ...teamFields,
        school: {
            type: String,
            required: true,
        },
        grade: {
            type: String,
            required: true,
        },
        division: {
            type: String,
            required: true,
            enum: ["D1", "D2", "both"],
        },
        teamGender: {
            type: String,
            required: true,
            enum: ["boys", "girls", "mixed"],
        },
        contactPhone: {
            type: String,
            select: false,
        },
        startsAt: {
            type: Date,
            required: true,
        },
        venue: {
            type: String,
            default: "",
        },
        status: {
            type: String,
            enum: ["open", "matched", "deleted"],
            default: "open",
        },
        acceptedRequestId: Schema.Types.ObjectId,
        requests: [requestSchema],
    },
    { timestamps: true }
);

matchSchema.index({
    status: 1,
    startsAt: 1,
});
matchSchema.index({
    "requests.teamId": 1,
});
matchSchema.index(
    {
        teamId: 1,
        startsAt: 1,
    },
    {
        unique: true,

        partialFilterExpression: {
            status: "open",
        },
    }
);

export const Match = mongoose.model("Match", matchSchema);
