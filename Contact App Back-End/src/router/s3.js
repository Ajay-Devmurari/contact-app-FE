/**
 * s3.routes.js
 * ----------------------------------
 * Express routes for MinIO / S3
 */

const express = require("express");
const router = express.Router();
const s3 = require("../config/s3-util");

// ======================================
// 1. GET UPLOAD PRESIGNED URL
// ======================================
/**
 * Query params:
 *  path     → folder path (optional)
 *  filename → original filename (required)
 *
 * Example:
 *  GET /api/s3/upload-url?path=users/avatar&filename=me.png
 */
router.get("/upload-url", async (req, res) => {
  try {
    const { path, filename } = req.query;

    if (!filename) {
      return res.status(400).json({
        success: false,
        message: "filename is required",
      });
    }

    const data = await s3.getUploadPresignedUrl(path, filename);

    res.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("UPLOAD URL ERROR:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ======================================
// 2. GET FILE VIEW/DOWNLOAD URL
// ======================================
/**
 * Query params:
 *  key → full S3 object key
 *
 * Example:
 *  GET /api/s3/file-url?key=users/avatar/me_123.png
 */
router.get("/file-url", async (req, res) => {
  try {
    const { key } = req.query;

    if (!key) {
      return res.status(400).json({
        success: false,
        message: "key is required",
      });
    }

    const url = await s3.getUploadedPresignedUrl(key);

    res.json({
      success: true,
      data: { url },
    });
  } catch (error) {
    console.error("FILE URL ERROR:", error);
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
});

// ======================================
// EXTRA ROUTES (OPTIONAL BUT USEFUL)
// ======================================

// List files by path
router.get("/files", async (req, res) => {
  try {
    const { path } = req.query;

    const files = await s3.getFilesByPath(path || "");

    res.json({
      success: true,
      data: files,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Delete file
router.delete("/file", async (req, res) => {
  try {
    const { key } = req.query;

    if (!key) {
      return res.status(400).json({
        success: false,
        message: "key is required",
      });
    }

    const result = await s3.deleteFile(key);

    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

module.exports = router;
