/**
 * s3.js
 * ------------------------------------
 * Common S3 (MinIO) helper functions
 * Compatible with AWS S3 & MinIO
 */

const AWS = require("aws-sdk");
const path = require("path");

// ======================
// CONFIG
// ======================
const BUCKET_NAME = "my-bucket"; // change if needed

const s3 = new AWS.S3({
  endpoint: "http://localhost:9000",
  accessKeyId: "admin",
  secretAccessKey: "admin123",
  s3ForcePathStyle: true, // REQUIRED for MinIO
  signatureVersion: "v4",
  region: "us-east-1",
});

// ======================
// INIT: CREATE BUCKET IF NOT EXISTS
// ======================
async function ensureBucketExists() {
  try {
    await s3.headBucket({ Bucket: BUCKET_NAME }).promise();
    console.log(`✅ Bucket "${BUCKET_NAME}" exists`);
  } catch (err) {
    if (err.statusCode === 404) {
      await s3.createBucket({ Bucket: BUCKET_NAME }).promise();
      console.log(`🪣 Bucket "${BUCKET_NAME}" created`);
    } else {
      throw err;
    }
  }
}

ensureBucketExists();

// ======================
// UTILS
// ======================

/**
 * Append timestamp before file extension
 * example: image.png → image_170000000.png
 */
function addTimestamp(filename) {
  const ext = path.extname(filename);
  const name = path.basename(filename, ext);
  return `${name}_${Date.now()}${ext}`;
}

/**
 * Check if object exists
 */
async function fileExists(key) {
  try {
    await s3.headObject({
      Bucket: BUCKET_NAME,
      Key: key,
    }).promise();
    return true;
  } catch (err) {
    if (err.code === "NotFound") return false;
    throw err;
  }
}

// ======================
// 1. GET UPLOAD PRESIGNED URL
// ======================
/**
 * @param {string} uploadPath - folder path (eg: "users/avatars")
 * @param {string} filename - original filename
 */
async function getUploadPresignedUrl(uploadPath, filename) {
  const newFilename = addTimestamp(filename);
  const key = uploadPath
    ? `${uploadPath}/${newFilename}`
    : newFilename;

  const url = await s3.getSignedUrlPromise("putObject", {
    Bucket: BUCKET_NAME,
    Key: key,
    Expires: 60 * 5, // 5 minutes
    ContentType: "application/octet-stream",
  });

  return {
    key,
    uploadUrl: url,
  };
}

// ======================
// 2. GET DOWNLOAD (VIEW) PRESIGNED URL
// ======================
/**
 * @param {string} key - full object key
 */
async function getUploadedPresignedUrl(key) {
  const exists = await fileExists(key);
  if (!exists) throw new Error("File does not exist");

  return s3.getSignedUrlPromise("getObject", {
    Bucket: BUCKET_NAME,
    Key: key,
    Expires: 60 * 10, // 10 minutes
  });
}

// ======================
// 3. DELETE FILE (SAFE)
// ======================
/**
 * @param {string} key - full object key
 */
async function deleteFile(key) {
  const exists = await fileExists(key);
  if (!exists) {
    return { success: false, message: "File not found" };
  }

  await s3.deleteObject({
    Bucket: BUCKET_NAME,
    Key: key,
  }).promise();

  return { success: true };
}

// ======================
// 4. GET FILE LIST BY PATH
// ======================
/**
 * @param {string} pathPrefix - folder path (eg: "users/avatars")
 */
async function getFilesByPath(pathPrefix) {
  const data = await s3.listObjectsV2({
    Bucket: BUCKET_NAME,
    Prefix: pathPrefix,
  }).promise();

  return data.Contents.map((file) => ({
    key: file.Key,
    size: file.Size,
    lastModified: file.LastModified,
  }));
}

// ======================
// EXTRA USEFUL FUNCTIONS
// ======================

/**
 * Upload file buffer directly (server-side upload)
 */
async function uploadBuffer(key, buffer, contentType) {
  await s3.putObject({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: buffer,
    ContentType: contentType,
  }).promise();

  return { success: true };
}

/**
 * Copy file inside bucket
 */
async function copyFile(sourceKey, destinationKey) {
  await s3.copyObject({
    Bucket: BUCKET_NAME,
    CopySource: `/${BUCKET_NAME}/${sourceKey}`,
    Key: destinationKey,
  }).promise();
}

/**
 * Get file metadata
 */
async function getFileMetadata(key) {
  return s3.headObject({
    Bucket: BUCKET_NAME,
    Key: key,
  }).promise();
}

// ======================
// EXPORTS
// ======================
module.exports = {
  getUploadPresignedUrl,
  getUploadedPresignedUrl,
  deleteFile,
  getFilesByPath,
  uploadBuffer,
  copyFile,
  getFileMetadata,
};
