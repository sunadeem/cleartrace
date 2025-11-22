// src/modules/parsing/parseUploadJob.ts
import { prisma } from "../../config/db";
import AdmZip from "adm-zip";
import path from "path";

function inferObjectType(fileName: string): string {
  const lower = fileName.toLowerCase();

  if (lower.includes("process") || lower.includes("pm_")) return "process_model";
  if (lower.includes("interface") || lower.includes("sail")) return "interface";
  if (lower.includes("record")) return "record_type";
  if (lower.includes("integration") || lower.includes("webapi")) return "integration";
  if (lower.includes("constant")) return "constant";
  if (lower.includes("decision")) return "decision";
  if (lower.includes("group")) return "group";

  return "unknown";
}

export async function parseUpload(uploadId: string) {
  console.log(`[parseUpload] parsing upload ${uploadId}`);

  const upload = await prisma.upload.findUnique({
    where: { id: uploadId },
  });

  if (!upload) {
    throw new Error("Upload not found");
  }

  // For now, we assume originalFileKey is a local path to the ZIP
  const zipPath = upload.originalFileKey;

  // Mark status as PARSING
  await prisma.upload.update({
    where: { id: uploadId },
    data: { status: "PARSING" },
  });

  const zip = new AdmZip(zipPath);
  const entries = zip.getEntries();

  const parsedObjectsData: any[] = [];

  for (const entry of entries) {
    if (entry.isDirectory) continue;

    const ext = path.extname(entry.entryName).toLowerCase();
    if (ext !== ".xml") continue; // Only care about XML files for now

    const xmlText = entry.getData().toString("utf8");

    parsedObjectsData.push({
      uploadId,
      platform: upload.platform,
      type: inferObjectType(entry.entryName),
      name: path.basename(entry.entryName, ext),
      externalId: null,
      rawStructure: {
        fileName: entry.entryName,
        xmlPreview: xmlText.slice(0, 2000), // store preview, we can deepen later
      },
      relations: [],
    });
  }

  // Clear existing objects if re-parsing
  await prisma.parsedObject.deleteMany({
    where: { uploadId },
  });

  if (parsedObjectsData.length > 0) {
    await prisma.parsedObject.createMany({
      data: parsedObjectsData,
    });
  }

  await prisma.upload.update({
    where: { id: uploadId },
    data: {
      status: "PARSED",
      parsedAt: new Date(),
    },
  });

  console.log(
    `[parseUpload] done for upload ${uploadId} - created ${parsedObjectsData.length} ParsedObjects`
  );
}
