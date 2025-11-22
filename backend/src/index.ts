import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "path";

import { uploadsRouter } from "./modules/uploads/uploads.controller";

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// TEMP auth middleware (replace with real auth later)
app.use((req, _res, next) => {
  // For now, just fake a user
  (req as any).userId = "demo-user";
  next();
});

// Routes
app.use("/uploads", uploadsRouter);

// Health check
app.get("/health", (_req, res) => {
  res.json({ status: "ok", env: process.env.NODE_ENV || "dev" });
});

// Static (optional): serve generated files later
app.use("/static", express.static(path.join(__dirname, "..", "public")));

app.listen(PORT, () => {
  console.log(`ClearTrace backend listening on http://localhost:${PORT}`);
});
