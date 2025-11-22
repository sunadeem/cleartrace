import { Router } from "express";
import multer from "multer";
import {
  createUpload,
  listUploadsForUser,
  getUploadForUser,
  markUploadDocsGeneration,
  getDocsForUpload,
} from "./uploads.service";

const upload = multer({ dest: "tmp/" });
export const uploadsRouter = Router();

// POST /uploads – upload Appian ZIP
uploadsRouter.post("/", upload.single("file"), async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "file is required" });
    }

    const newUpload = await createUpload({
      userId,
      localFilePath: file.path,
      originalFileName: file.originalname,
    });

    return res.status(201).json({
      id: newUpload.id,
      status: newUpload.status,
      createdAt: newUpload.createdAt,
    });
  } catch (err: any) {
    console.error("[POST /uploads] error", err);
    return res.status(500).json({ error: "internal_error" });
  }
});

// GET /uploads – list uploads for user
uploadsRouter.get("/", async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const uploads = await listUploadsForUser(userId);
    return res.json({ items: uploads });
  } catch (err: any) {
    console.error("[GET /uploads] error", err);
    return res.status(500).json({ error: "internal_error" });
  }
});

// GET /uploads/:id – get single upload
uploadsRouter.get("/:id", async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const uploadId = req.params.id;

    const upload = await getUploadForUser(uploadId, userId);
    if (!upload) return res.sendStatus(404);

    return res.json(upload);
  } catch (err: any) {
    console.error("[GET /uploads/:id] error", err);
    return res.status(500).json({ error: "internal_error" });
  }
});

// POST /uploads/:id/generate – trigger docs generation
uploadsRouter.post("/:id/generate", async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const uploadId = req.params.id;

    const updated = await markUploadDocsGeneration(uploadId, userId);
    return res.json({ id: updated.id, status: updated.status });
  } catch (err: any) {
    console.error("[POST /uploads/:id/generate] error", err);
    if (err.message === "Upload not found") {
      return res.sendStatus(404);
    }
    return res.status(500).json({ error: "internal_error" });
  }
});

// GET /uploads/:id/docs – get docs for upload
uploadsRouter.get("/:id/docs", async (req, res) => {
  try {
    const userId = (req as any).userId as string;
    const uploadId = req.params.id;

    const result = await getDocsForUpload(uploadId, userId);
    return res.json({
      uploadId: result.upload.id,
      sections: result.sections,
    });
  } catch (err: any) {
    console.error("[GET /uploads/:id/docs] error", err);
    if (err.message === "Upload not found") {
      return res.sendStatus(404);
    }
    return res.status(500).json({ error: "internal_error" });
  }
});
