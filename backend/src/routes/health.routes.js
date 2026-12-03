import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      throw new Error("Database is not connected");
    }
    await mongoose.connection.db.admin().ping();
    return res.status(200).json({
      success: true,
      data: {
        status: "ok",
        database: "connected",
      },
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
