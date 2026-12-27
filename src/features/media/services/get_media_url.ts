"use server";

import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { TRPCError } from "@trpc/server";
import { getMaxMediaSize, normalizeMediaType } from "../lib/media-types";

const PRESIGN_EXPIRES_IN = 60 * 10; // 10 minutes

let s3: S3Client | null = null;

const getS3Client = (): S3Client => {
  if (s3) return s3;

  const {
    AWS_REGION: region,
    AWS_ENDPOINT_URL_S3: endpoint,
    AWS_ACCESS_KEY_ID: accessKeyId,
    AWS_SECRET_ACCESS_KEY: secretAccessKey,
  } = process.env;

  if (!region || !endpoint || !accessKeyId || !secretAccessKey) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Object storage is not configured",
    });
  }

  s3 = new S3Client({
    region,
    endpoint,
    forcePathStyle: true, // required for S3-compatible endpoints such as Neon
    credentials: { accessKeyId, secretAccessKey },
    // Avoid signing an empty-body checksum, which breaks browser PUT uploads.
    requestChecksumCalculation: "WHEN_REQUIRED",
  });

  return s3;
};

export const getUploadUrl = async (key: string, type: string) => {
  const maxSize = getMaxMediaSize(type);
  if (maxSize === null) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Only image and video files are allowed",
    });
  }

  const bucket = process.env.BUCKET;
  if (!bucket) {
    throw new TRPCError({
      code: "INTERNAL_SERVER_ERROR",
      message: "Object storage bucket is not configured",
    });
  }

  const contentType = normalizeMediaType(type);
  const url = await getSignedUrl(
    getS3Client(),
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: contentType,
    }),
    { expiresIn: PRESIGN_EXPIRES_IN },
  );

  return { url, key, contentType, maxSize };
};
