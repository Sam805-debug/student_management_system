import type { Request, Response, NextFunction } from "express";
import User from "../models/User";

export function requireRole(role: string) {
  return async (req: any, res: Response, next: NextFunction) => {
    try {
      const userId = req.session.userId;
      if (!userId) {
        return res.status(401).json({ success: false, message: "Unauthorized" });
      }

      const user = await User.findById(userId).lean();
      if (!user) {
        return res.status(401).json({ success: false, message: "Unauthorized" });
      }

      if (user.role !== role) {
        return res.status(403).json({ success: false, message: "Forbidden" });
      }

      next();
    } catch (err) {
      next(err);
    }
  };
}
