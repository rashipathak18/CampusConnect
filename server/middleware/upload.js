
import multer from "multer";
import path from "path";
import fs from "fs";
import fsPromises from "fs/promises";
import { randomUUID } from "crypto";
import { fileURLToPath } from "url";

import { fileTypeFromFile, FileTypeParser } from "file-type";
import { detectCfbf } from "@file-type/cfbf";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const uploadDirectory = path.resolve(
  __dirname,
  "../uploads"
);

fs.mkdirSync(uploadDirectory, { recursive: true });

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const allowedExtensions = [
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx"
];

const allowedMimeTypes = {
  ".pdf": [
    "application/pdf",
    "application/octet-stream"
  ],

  ".doc": [
    "application/msword",
    "application/x-cfb",
    "application/vnd.ms-office",
    "application/octet-stream"
  ],

  ".docx": [
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/zip",
    "application/octet-stream"
  ],

  ".ppt": [
    "application/vnd.ms-powerpoint",
    "application/x-cfb",
    "application/vnd.ms-office",
    "application/octet-stream"
  ],

  ".pptx": [
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "application/zip",
    "application/octet-stream"
  ]
};

// Generate unique and safe filenames
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDirectory);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(
      file.originalname || ""
    ).toLowerCase();

    cb(null, `${randomUUID()}${extension}`);
  }
});

// Validate extension before storing the file
const fileFilter = (req, file, cb) => {
  const extension = path.extname(
    file.originalname || ""
  ).toLowerCase();

  if (!allowedExtensions.includes(extension)) {
    return cb(
      new Error(
        "Only PDF, DOC, DOCX, PPT and PPTX files are allowed."
      )
    );
  }

  cb(null, true);
};

// Configure Multer
const upload = multer({
  storage,
  fileFilter,

  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 1,
    fields: 10,
    fieldNameSize: 100,
    fieldSize: 1024 * 1024
  }
});

// Remove invalid uploaded files
async function removeUploadedFile(filePath) {
  if (!filePath) return;

  try {
    await fsPromises.unlink(filePath);
  } catch (error) {
    if (error.code !== "ENOENT") {
      console.error("File cleanup failed:", error.message);
    }
  }
}

// Handle Multer errors safely
export const uploadSingle = (req, res, next) => {
  upload.single("file")(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError) {
      const tooLarge = error.code === "LIMIT_FILE_SIZE";

      return res.status(tooLarge ? 413 : 400).json({
        success: false,
        message: tooLarge
          ? "File size cannot exceed 10 MB."
          : "Invalid file upload request."
      });
    }

    return res.status(415).json({
      success: false,
      message: error.message || "Unsupported file format."
    });
  });
};

// Validate MIME type and actual file signature
export const validateUploadedFile = async (
  req,
  res,
  next
) => {
  if (!req.file) {
    return next();
  }

  try {
    const extension = path.extname(
      req.file.originalname || ""
    ).toLowerCase();

    const mimeType = req.file.mimetype;

    // Check MIME type
    if (!allowedMimeTypes[extension]?.includes(mimeType)) {
      await removeUploadedFile(req.file.path);

      return res.status(415).json({
        success: false,
        message: "File MIME type does not match the allowed format."
      });
    }

    let detectedType;

    // Legacy DOC and PPT use CFBF/OLE container signatures
    if (extension === ".doc" || extension === ".ppt") {
      const parser = new FileTypeParser({
        customDetectors: [detectCfbf]
      });

      detectedType = await parser.fromFile(
        req.file.path
      );

      if (!detectedType) {
        await removeUploadedFile(req.file.path);

        return res.status(415).json({
          success: false,
          message: "Invalid legacy Office document signature."
        });
      }

    } else {
      // Verify PDF, DOCX and PPTX signatures
      detectedType = await fileTypeFromFile(
        req.file.path
      );

      if (
        !detectedType ||
        detectedType.ext !== extension.slice(1)
      ) {
        await removeUploadedFile(req.file.path);

        return res.status(415).json({
          success: false,
          message: "Uploaded file content does not match its extension."
        });
      }
    }

    next();

  } catch (error) {
    await removeUploadedFile(req.file.path);

    console.error(
      "File validation error:",
      error.message
    );

    return res.status(415).json({
      success: false,
      message: "Unable to verify uploaded file."
    });
  }
};

export default upload;
