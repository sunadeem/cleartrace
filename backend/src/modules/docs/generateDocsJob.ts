// src/modules/docs/generateDocsJob.ts
import { prisma } from "../../config/db";

export async function generateDocsForUpload(uploadId: string) {
  console.log(`[generateDocs] generating docs for upload ${uploadId}`);

  // Get all parsed objects for this upload
  const objects = await prisma.parsedObject.findMany({
    where: { uploadId },
    orderBy: { createdAt: "asc" },
  });

  console.log(`[generateDocs] found ${objects.length} ParsedObjects`);

  // Delete existing document sections (in case of re-run)
  await prisma.documentSection.deleteMany({
    where: { uploadId },
  });

  // Create a simple doc section per object
  for (const obj of objects) {
    await prisma.documentSection.create({
      data: {
        uploadId,
        objectId: obj.id,
        // use a generic type for now; we can refine later
        sectionType: "PROCESS_MODEL", // matches SectionType enum
        title: `Object: ${obj.name}`,
        content: {
          summary: `Auto-generated placeholder documentation for ${obj.type} "${obj.name}".`,
          platform: obj.platform,
          rawStructurePreview: obj.rawStructure,
        },
        modelUsed: "stub-simple",
      } as any,
    });
  }

  // Also create a high-level overview section
  await prisma.documentSection.create({
    data: {
      uploadId,
      sectionType: "OVERVIEW",
      title: "Application Overview",
      content: {
        summary: `This overview was automatically generated for upload ${uploadId}. It has ${objects.length} parsed objects.`,
      },
      modelUsed: "stub-simple",
    } as any,
  });

  // Mark upload as completed
  await prisma.upload.update({
    where: { id: uploadId },
    data: {
      status: "COMPLETED",
      completedAt: new Date(),
    },
  });

  console.log(`[generateDocs] done for upload ${uploadId}`);
}
