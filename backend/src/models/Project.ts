import mongoose from "mongoose";

export type ProjectStatus = "Draft" | "Submitted" | "Active" | "UnderReview" | "Completed";

export type ProjectDoc = {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  techStack: string[];
  studentId: mongoose.Types.ObjectId;
  mentorId: mongoose.Types.ObjectId | null;
  status: ProjectStatus;
  createdAt: Date;
  updatedAt: Date;
};

const ProjectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true, default: "" },
    techStack: { type: [String], default: [] },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    mentorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    status: {
      type: String,
      required: true,
      enum: ["Draft", "Submitted", "Active", "UnderReview", "Completed"],
      default: "Draft",
    },
  },
  { timestamps: true }
);

const Project = mongoose.model<ProjectDoc>("Project", ProjectSchema);
export default Project;
