import { Router } from "express";
import User from "../models/User";
import Project from "../models/Project";
import { requireAuth } from "../middlewares/requireAuth";
import { requireRole } from "../middlewares/requireRole";

const router = Router();

function toUserProfile(user: any) {
    return {
        id: String(user._id),
        email: user.email,
        name: user.name,
        role: user.role,
    };
}

function toProject(project: any) {
    return {
        id: String(project._id),
        title: project.title,
        description: project.description,
        techStack: project.techStack || [],
        studentId: String(project.studentId),
        mentorId: project.mentorId ? String(project.mentorId) : null,
        status: project.status,
        createdAt: project.createdAt,
    };
}

router.get("/users", requireAuth, requireRole("Admin"), async (_req, res, next) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        res.json({ success: true, data: { users: users.map(toUserProfile) } });
    } catch (err) {
        next(err);
    }
});

router.patch(
    "/users/:id/role",
    requireAuth,
    requireRole("Admin"),
    async (req, res, next) => {
        try {
            const { role } = req.body || {};
            const userId = req.params.id;
            if (!role) {
                return res.status(400).json({ success: false, message: "Missing role" });
            }

            const user = await User.findByIdAndUpdate(
                userId,
                { role },
                { new: true }
            );

            if (!user) {
                return res.status(404).json({ success: false, message: "User not found" });
            }

            res.json({ success: true, data: toUserProfile(user) });
        } catch (err) {
            next(err);
        }
    }
);

router.get(
    "/projects",
    requireAuth,
    requireRole("Admin"),
    async (_req, res, next) => {
        try {
            const projects = await Project.find().sort({ createdAt: -1 });
            const users = await User.find();
            res.json({
                success: true,
                data: {
                    projects: projects.map(toProject),
                    users: users.map(toUserProfile),
                },
            });
        } catch (err) {
            next(err);
        }
    }
);

router.post(
    "/projects/:id/assign-mentor",
    requireAuth,
    requireRole("Admin"),
    async (req, res, next) => {
        try {
            const projectId = req.params.id;
            const { mentorId } = req.body || {};
            if (!mentorId) {
                return res.status(400).json({ success: false, message: "Missing mentorId" });
            }

            const project = await Project.findByIdAndUpdate(
                projectId,
                { mentorId, status: "Active" },
                { new: true }
            );

            if (!project) {
                return res.status(404).json({ success: false, message: "Project not found" });
            }

            res.json({ success: true, data: toProject(project) });
        } catch (err) {
            next(err);
        }
    }
);

export default router;
