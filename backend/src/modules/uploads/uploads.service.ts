import { prisma } from "../../config/db";
import path from "path";
import fs from "fs";
import { parseUpload } from "../parsing/parseUploadJob";
import { generateDocsForUpload } from "../docs/generateDocsJob";

interface CreateUploadParams {
  userId: string;
  localFilePath: string;
  originalFileName: string;
}

export async function createUpload(params: CreateUploadParams) {
  const { userId, localFilePath, originalFileName } = params;

  // For now, we skip S3 and just store the local file path directly
  const storageKey = localFilePath;

  const upload = await prisma.upload.create({
    data: {
      userId,
      originalFileKey: storageKey,
      status: "PENDING",
      platform: "appian",
    },
  });

  // Immediately parse synchronously for now (later: move to queue/worker)
  await parseUpload(upload.id);

  // At this point, status should be PARSED and ParsedObjects exist
  return await prisma.upload.findUnique({ where: { id: upload.id } });
}

export async function listUploadsForUser(userId: string) {
  return prisma.upload.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}

export async function getUploadForUser(uploadId: string, userId: string) {
  return prisma.upload.findFirst({
    where: { id: uploadId, userId },
  });
}

export async function markUploadDocsGeneration(uploadId: string, userId: string) {
  const upload = await prisma.upload.findFirst({
    where: { id: uploadId, userId },
  });

  if (!upload) {
    throw new Error("Upload not found");
  }

  // Mark status GENERATING_DOCS
  await prisma.upload.update({
    where: { id: upload.id },
    data: { status: "GENERATING_DOCS" },
  });

  // For now run synchronously (later: move to background job)
  await generateDocsForUpload(upload.id);

  const updated = await prisma.upload.findUnique({ where: { id: upload.id } });
  return updated;
}

export async function getDocsForUpload(uploadId: string, userId: string) {
  const upload = await prisma.upload.findFirst({
    where: { id: uploadId, userId },
  });
  if (!upload) {
    throw new Error("Upload not found");
  }

  const sections = await prisma.documentSection.findMany({
    where: { uploadId },
    orderBy: { createdAt: "asc" },
  });

  return { upload, sections };
}
