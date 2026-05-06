import express from "express";
import session from "express-session";
import cors from "cors";
import { connectDB } from "./config/db";
import { errorHandler } from "./middlewares/errorHandler";
import auth from "./routes/auth.routes";
import projects from "./routes/project.routes";
import admin from "./routes/admin.routes";

connectDB().catch((err) => {
    console.error("Failed to connect to MongoDB:", err?.message || err);
});
const app = express();
app.use(cors({ origin: ["http://localhost:3000", "http://localhost:3001"], credentials: true }));
app.use(express.json());
app.use(
    session({
        secret: process.env.SESSION_SECRET || "dev",
        resave: false,
        saveUninitialized: false,
    })
);

app.use("/auth", auth);
app.use("/projects", projects);
app.use("/admin", admin);

app.use(errorHandler);

app.listen(4000, () => console.log("Backend running on 4000"));
