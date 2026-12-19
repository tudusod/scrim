import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { authRouter } from "./routes/auth.js";
import { teamsRouter } from "./routes/teams.js";
import { matchesRouter } from "./routes/matches.js";
import { connectDB } from "./config/db.js";

dotenv.config();

const app = express();
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/teams", teamsRouter);
app.use("/api/matches", matchesRouter);

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});


const connectDB =async() => { 
await "mongodb+srv://scrimmage1212_db_user:<bkuC9WKvxHwN#4e>@ryv1.jdofnpx.mongodb.net/?appName=Ryv1"
}
await connectDB();

if (!process.env.VERCEL) {
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

export default app;
