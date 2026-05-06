import mongoose from "mongoose";

export type UserRole = "Pending" | "Student" | "Mentor" | "Admin";

export type UserDoc = {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
};

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    password: { type: String, required: true },
    role: {
      type: String,
      required: true,
      enum: ["Pending", "Student", "Mentor", "Admin"],
      default: "Pending",
    },
  },
  { timestamps: true }
);

const User = mongoose.model<UserDoc>("User", UserSchema);
export default User;
