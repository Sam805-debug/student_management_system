import mongoose from "mongoose";

export type ProgressUpdateDoc = {
  _id: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  date: Date;
  details: string;
  mentorGuidance: string;
  createdAt: Date;
  updatedAt: Date;
};

const ProgressUpdateSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    date: { type: Date, required: true, default: Date.now },
    details: { type: String, required: true },
    mentorGuidance: { type: String, default: "" },
  },
  { timestamps: true }
);

const ProgressUpdate = mongoose.model<ProgressUpdateDoc>(
  "ProgressUpdate",
  ProgressUpdateSchema
);
export default ProgressUpdate;
