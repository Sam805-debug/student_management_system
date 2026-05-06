import { Router } from "express";
import mongoose from "mongoose";
import Project from "../models/Project";
import ProgressUpdate from "../models/ProgressUpdate";
import User from "../models/User";
import { requireAuth } from "../middlewares/requireAuth";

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

function toUpdate(update: any) {
    return {
        id: String(update._id),
        projectId: String(update.projectId),
        date: update.date,
        details: update.details,
        mentorGuidance: update.mentorGuidance || "",
    };
}

router.post("/", requireAuth, async (req: any, res: any, next: any) => {
    try {
        const { title, description, techStack, status } = req.body || {};
        if (!title) {
            return res.status(400).json({ success: false, message: "Missing title" });
        }
        if (!description) {
            return res.status(400).json({ success: false, message: "Missing description" });
        }

        const studentId = req.session.userId!;
        const project = await Project.create({
            title,
            description,
            techStack: Array.isArray(techStack) ? techStack : [],
            status: status || "Draft",
            studentId: new mongoose.Types.ObjectId(studentId),
            mentorId: null,
        });

        res.json({ success: true, data: toProject(project) });
    } catch (err) {
        next(err);
    }
});

router.get("/mine", requireAuth, async (req: any, res: any, next: any) => {
    try {
        const studentId = req.session.userId!;
        const projects = await Project.find({ studentId }).sort({ createdAt: -1 });

        const mentorIds = Array.from(
            new Set(
                projects
                    .map((p: any) => (p.mentorId ? String(p.mentorId) : null))
                    .filter(Boolean)
            )
        ) as string[];

        const mentorsArr = mentorIds.length
            ? await User.find({ _id: { $in: mentorIds } })
            : [];

        const mentors = mentorsArr.reduce((acc: any, u: any) => {
            acc[String(u._id)] = toUserProfile(u);
            return acc;
        }, {} as Record<string, any>);

        res.json({
            success: true,
            data: {
                projects: projects.map(toProject),
                mentors,
            },
        });
    } catch (err) {
        next(err);
    }
});

router.get("/assigned", requireAuth, async (req: any, res: any, next: any) => {
    try {
        const mentorId = req.session.userId!;
        const projects = await Project.find({ mentorId }).sort({ createdAt: -1 });
        res.json({ success: true, data: { projects: projects.map(toProject) } });
    } catch (err) {
        next(err);
    }
});

router.get("/:id", async (req, res, next) => {
    try {
        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ success: false, message: "Not found" });
        }

        const [student, mentor, updates] = await Promise.all([
            User.findById(project.studentId),
            project.mentorId ? User.findById(project.mentorId) : Promise.resolve(null),
            ProgressUpdate.find({ projectId: project._id }).sort({ date: -1 }),
        ]);

        res.json({
            success: true,
            data: {
                project: toProject(project),
                student: student ? toUserProfile(student) : null,
                mentor: mentor ? toUserProfile(mentor) : null,
                updates: updates.map(toUpdate),
            },
        });
    } catch (err) {
        next(err);
    }
});

router.post("/:id/updates", requireAuth, async (req: any, res: any, next: any) => {
    try {
        const { details } = req.body || {};
        if (!details) {
            return res.status(400).json({ success: false, message: "Missing details" });
        }

        const project = await Project.findById(req.params.id);
        if (!project) {
            return res.status(404).json({ success: false, message: "Not found" });
        }

        const userId = req.session.userId!;
        const isStudent = String(project.studentId) === String(userId);
        const isMentor = project.mentorId && String(project.mentorId) === String(userId);
        if (!isStudent && !isMentor) {
            return res.status(403).json({ success: false, message: "Forbidden" });
        }

        const update = await ProgressUpdate.create({
            projectId: project._id,
            details,
            mentorGuidance: "",
        });

        res.json({ success: true, data: toUpdate(update) });
    } catch (err) {
        next(err);
    }
});

export default router;
