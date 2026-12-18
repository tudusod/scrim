import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI, {
            tls: true,
            serverSelectionTimeoutMS: 5000,
        });
        console.log("MongoDB connected");
    } catch (err) {
        for (const [addr, desc] of err.reason?.servers ?? []) {
            console.error("NODE:", addr, "| ERROR:", desc.error?.message);
        }
        process.exit(1);
    }
};
