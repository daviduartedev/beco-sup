import "server-only";
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { FetchHttpHandler } from "@smithy/fetch-http-handler";
import { serverEnv } from "@/lib/env";

const BUCKET = "uploads";

function storage() {
  return new S3Client({
    endpoint: serverEnv("BECO_STORAGE_ENDPOINT", "AWS_ENDPOINT_URL_S3"),
    region: serverEnv("BECO_STORAGE_REGION", "AWS_REGION"),
    credentials: {
      accessKeyId: serverEnv("BECO_STORAGE_ACCESS_KEY_ID", "AWS_ACCESS_KEY_ID"),
      secretAccessKey: serverEnv("BECO_STORAGE_SECRET_ACCESS_KEY", "AWS_SECRET_ACCESS_KEY"),
    },
    forcePathStyle: true,
    // Na Vercel, preserve o transporte HTTP nativo do SDK para Node.js.
    requestHandler: process.env.VERCEL === "1" ? undefined : new FetchHttpHandler(),
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
}

export async function uploadPhoto(path: string, file: File) {
  await storage().send(new PutObjectCommand({
    Bucket: BUCKET, Key: path, Body: new Uint8Array(await file.arrayBuffer()),
    ContentType: file.type, ContentLength: file.size,
  }));
}

export async function deletePhotos(paths: string[]) {
  const client = storage();
  await Promise.all(paths.map((path) => client.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: path }))));
}

export async function readPhoto(path: string) {
  return storage().send(new GetObjectCommand({ Bucket: BUCKET, Key: path }));
}
