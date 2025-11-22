import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import fs from "fs";

const region = process.env.S3_REGION || "us-east-1";

export const s3 = new S3Client({
  region,
  credentials: process.env.S3_ACCESS_KEY
    ? {
        accessKeyId: process.env.S3_ACCESS_KEY as string,
        secretAccessKey: process.env.S3_SECRET_KEY as string,
      }
    : undefined,
});

const bucket = process.env.S3_BUCKET || "cleartrace-dev";

export async function uploadFileToS3(localPath: string, key: string) {
  // In MVP you can skip this and just store localPath in DB if you want.
  const fileStream = fs.createReadStream(localPath);

  const cmd = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: fileStream,
  });

  await s3.send(cmd);
  return `s3://${bucket}/${key}`;
}
