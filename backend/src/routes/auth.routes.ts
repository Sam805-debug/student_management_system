import { Router } from "express";
import User from "../models/User";

const router = Router();

function toUserProfile(user: any) {
    return {
        id: String(user._id),
        email: user.email,
        name: user.name,
        role: user.role,
    };
}

router.post("/register", async (req, res, next) => {
    try {
        const { name, email, password, role } = req.body || {};
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "Missing fields" });
        }

        const existing = await User.findOne({ email }).lean();
        if (existing) {
            return res.status(409).json({ success: false, message: "Email already registered" });
        }

        // Validate role if provided
        const validRoles = ["Pending", "Student", "Mentor", "Admin"];
        const userRole = role && validRoles.includes(role) ? role : "Pending";

        const user = await User.create({ name, email, password, role: userRole });
        res.json({ success: true, data: toUserProfile(user) });
    } catch (err) {
        next(err);
    }
});

router.post("/login", async (req: any, res: any, next: any) => {
    try {
        const { email, password } = req.body || {};
        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Missing fields" });
        }

        const user = await User.findOne({ email });
        if (!user || user.password !== password) {
            return res.status(401).json({ success: false, message: "Invalid credentials" });
        }

        req.session.userId = String(user._id);
        res.json({ success: true, data: toUserProfile(user) });
    } catch (err) {
        next(err);
    }
});

router.post("/logout", (req: any, res: any) => {
    req.session.destroy(() => {
        res.json({ success: true, data: true });
    });
});

router.get("/me", async (req: any, res: any, next: any) => {
    try {
        if (!req.session.userId) {
            return res.json({ success: true, data: null });
        }

        const user = await User.findById(req.session.userId);
        if (!user) {
            return res.json({ success: true, data: null });
        }

        res.json({ success: true, data: toUserProfile(user) });
    } catch (err) {
        next(err);
    }
});

export default router;
