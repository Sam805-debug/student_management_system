import mongoose from "mongoose";
import User from "../models/User";

async function ensureDefaultAdmin() {
  const email = process.env.DEFAULT_ADMIN_EMAIL || "singhsmeer805@gmail.com";
  const password = process.env.DEFAULT_ADMIN_PASSWORD || "123456789";
  const name = process.env.DEFAULT_ADMIN_NAME || "sameer.admin";

  const existing = await User.findOne({ email });
  if (!existing) {
    await User.create({ email, password, name, role: "Admin" });
    console.log("Default admin created:", email);
    return;
  }

  let changed = false;
  if (existing.role !== "Admin") {
    existing.role = "Admin";
    changed = true;
  }
  if (existing.name !== name) {
    existing.name = name;
    changed = true;
  }
  if (existing.password !== password) {
    existing.password = password;
    changed = true;
  }

  if (changed) {
    await existing.save();
    console.log("Default admin updated:", email);
  }
}

async function ensureDefaultStudent() {
  const email =
    process.env.DEFAULT_STUDENT_EMAIL || "singhrajputsameer773@gmail.com";
  const password = process.env.DEFAULT_STUDENT_PASSWORD || "12345678";
  const name = process.env.DEFAULT_STUDENT_NAME || "sam";

  const existing = await User.findOne({ email });
  if (!existing) {
    await User.create({ email, password, name, role: "Student" });
    console.log("Default student created:", email);
    return;
  }

  let changed = false;
  if (existing.role !== "Student") {
    existing.role = "Student";
    changed = true;
  }
  if (existing.name !== name) {
    existing.name = name;
    changed = true;
  }
  if (existing.password !== password) {
    existing.password = password;
    changed = true;
  }

  if (changed) {
    await existing.save();
    console.log("Default student updated:", email);
  }
}

export async function connectDB() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/spms";
  await mongoose.connect(uri);
  console.log("MongoDB connected");
  await ensureDefaultAdmin();
  await ensureDefaultStudent();
}
