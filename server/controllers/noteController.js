
import Note from "../models/Note.js";
import fs from "fs";
import fsPromises from "fs/promises";
import path from "path";
import os from "os";
import mongoose from "mongoose";
import { spawn } from "child_process";
import { fileURLToPath, pathToFileURL } from "url";

import {
  uploadDocument,
  deleteCloudinaryDocument,
  getPrivateDocumentUrl
} from "../services/cloudinaryStorage.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDirectory = path.resolve(
  __dirname,
  "../uploads"
);

const libreOfficeExecutable =
  process.env.LIBREOFFICE_PATH ||
  (process.platform === "win32"
    ? "C:\\Program Files\\LibreOffice\\program\\soffice.com"
    : "soffice");

const supportedExtensions = [
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx"
];

const mimeTypes = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation"
};

// Safely resolve existing local files
function getLocalFilePath(fileUrl) {
  const fileName = path.basename(fileUrl || "");

  if (!fileName) return null;

  const filePath = path.resolve(
    uploadsDirectory,
    fileName
  );

  if (!filePath.startsWith(uploadsDirectory + path.sep)) {
    return null;
  }

  return filePath;
}

// Delete local file
async function removeLocalFile(fileUrl) {
  const filePath = getLocalFilePath(fileUrl);

  if (!filePath) return;

  await fsPromises.rm(filePath, { force: true });
}

// Generate temporary Cloudinary download URL
function createCloudinaryDownloadUrl(note) {
  const extension = path.extname(note.fileName).toLowerCase();

  if (!note.cloudinaryPublicId) {
    throw new Error("Cloudinary file reference is missing.");
  }

  return getPrivateDocumentUrl({
    publicId: note.cloudinaryPublicId,
    format: extension.slice(1),
    resourceType: note.cloudinaryResourceType || "raw",
    deliveryType: note.cloudinaryDeliveryType || "authenticated",
    expiresInSeconds: 120,
    attachment: false
  });
}

// Read files from either local storage or Cloudinary
async function getNoteFileBuffer(note) {
  if (note.storageProvider === "cloudinary") {
    const downloadUrl = createCloudinaryDownloadUrl(note);

    const response = await fetch(downloadUrl);

    if (!response.ok) {
      throw new Error("Unable to retrieve Cloudinary document.");
    }

    return Buffer.from(await response.arrayBuffer());
  }

  const filePath = getLocalFilePath(note.fileUrl);

  if (!filePath || !fs.existsSync(filePath)) {
    throw new Error("Local document file not found.");
  }

  return fsPromises.readFile(filePath);
}

// Convert Office documents to PDF
function convertToPdf(
  inputPath,
  outputDirectory,
  profileDirectory
) {
  return new Promise((resolve, reject) => {
    const args = [
      `-env:UserInstallation=${pathToFileURL(profileDirectory).href}`,
      "--headless",
      "--nologo",
      "--nodefault",
      "--nolockcheck",
      "--convert-to",
      "pdf",
      "--outdir",
      outputDirectory,
      inputPath
    ];

    const child = spawn(
      libreOfficeExecutable,
      args,
      {
        windowsHide: true,
        stdio: ["ignore", "ignore", "pipe"]
      }
    );

    let stderr = "";
    let settled = false;

    const finish = (callback, value) => {
      if (settled) return;

      settled = true;
      clearTimeout(timer);
      callback(value);
    };

    const timer = setTimeout(() => {
      child.kill();

      finish(
        reject,
        new Error("Document conversion timed out.")
      );
    }, 60000);

    child.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    child.on("error", (error) => {
      finish(reject, error);
    });

    child.on("close", (code) => {
      if (code === 0) {
        finish(resolve);
      } else {
        finish(
          reject,
          new Error(stderr || "Document conversion failed.")
        );
      }
    });
  });
}

// Get all notes
export const getNotes = async (req, res) => {
  try {
    const notes = await Note.find().sort({
      createdAt: -1
    });

    res.status(200).json({
      success: true,
      count: notes.length,
      notes
    });

  } catch (error) {
    console.error("Get notes error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to load notes."
    });
  }
};

// Create a new note using Cloudinary
export const createNote = async (req, res) => {
  let cloudinaryAsset = null;

  try {
    const { title, subject, category } = req.body;

    if (
      typeof title !== "string" ||
      typeof subject !== "string" ||
      !title.trim() ||
      !subject.trim() ||
      !req.file
    ) {
      return res.status(400).json({
        success: false,
        message: "Title, subject and file are required."
      });
    }

    const uploadResult = await uploadDocument({
      filePath: req.file.path,
      originalName: req.file.originalname,
      folder: "notes"
    });

    cloudinaryAsset = uploadResult;

    const note = await Note.create({
      title: title.trim(),
      subject: subject.trim(),
      category: category || "Notes",

      fileName: req.file.originalname,
      fileUrl: uploadResult.fileUrl,

      storageProvider: "cloudinary",
      cloudinaryPublicId: uploadResult.publicId,
      cloudinaryAssetId: uploadResult.assetId,
      cloudinaryResourceType: uploadResult.resourceType,
      cloudinaryDeliveryType: uploadResult.deliveryType
    });

    res.status(201).json({
      success: true,
      message: "Note uploaded successfully to Cloudinary!",
      note
    });

  } catch (error) {
    // Roll back Cloudinary upload if database creation fails
    if (cloudinaryAsset?.publicId) {
      try {
        await deleteCloudinaryDocument({
          publicId: cloudinaryAsset.publicId,
          resourceType: cloudinaryAsset.resourceType,
          deliveryType: cloudinaryAsset.deliveryType
        });
      } catch (cleanupError) {
        console.error(
          "Cloudinary rollback failed:",
          cleanupError.message
        );
      }
    }

    console.error("Create note error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to upload note."
    });

  } finally {
    // Remove temporary local Multer file
    if (req.file?.path) {
      try {
        await fsPromises.rm(req.file.path, {
          force: true
        });
      } catch (cleanupError) {
        console.error(
          "Temporary file cleanup failed:",
          cleanupError.message
        );
      }
    }
  }
};

// Update note details
export const updateNote = async (req, res) => {
  try {
    const { title, subject, category } = req.body;

    if (
      (title !== undefined &&
        (typeof title !== "string" || !title.trim())) ||
      (subject !== undefined &&
        (typeof subject !== "string" || !subject.trim()))
    ) {
      return res.status(400).json({
        success: false,
        message: "Title and subject cannot be empty."
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID."
      });
    }

    const updates = {};

    if (title !== undefined) updates.title = title.trim();
    if (subject !== undefined) updates.subject = subject.trim();
    if (category !== undefined) updates.category = category;

    const note = await Note.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found."
      });
    }

    res.status(200).json({
      success: true,
      message: "Note updated successfully!",
      note
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Delete note
export const deleteNote = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID."
      });
    }

    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found."
      });
    }

    await note.deleteOne();

    try {
      if (note.storageProvider === "cloudinary") {
        await deleteCloudinaryDocument({
          publicId: note.cloudinaryPublicId,
          resourceType: note.cloudinaryResourceType || "raw",
          deliveryType: note.cloudinaryDeliveryType || "authenticated"
        });
      } else {
        await removeLocalFile(note.fileUrl);
      }
    } catch (cleanupError) {
      console.error(
        "Note file cleanup error:",
        cleanupError.message
      );
    }

    res.status(200).json({
      success: true,
      message: "Note deleted successfully!"
    });

  } catch (error) {
    console.error("Delete note error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to delete note."
    });
  }
};

// Download note securely
export const downloadNote = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID."
      });
    }

    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found."
      });
    }

    const fileBuffer = await getNoteFileBuffer(note);

    const extension = path.extname(note.fileName).toLowerCase();
    const contentType =
      mimeTypes[extension] || "application/octet-stream";

    res.set({
      "Content-Type": contentType,
      "Content-Length": fileBuffer.length,
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(path.basename(note.fileName))}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff"
    });

    res.status(200).send(fileBuffer);

  } catch (error) {
    console.error("Download note error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to download note."
    });
  }
};

// Preview PDF and Office documents
export const previewNote = async (req, res) => {
  let tempDirectory;

  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid note ID."
      });
    }

    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found."
      });
    }

    const extension = path.extname(
      note.fileName || ""
    ).toLowerCase();

    if (!supportedExtensions.includes(extension)) {
      return res.status(415).json({
        success: false,
        message: "Unsupported document format."
      });
    }

    const originalBuffer = await getNoteFileBuffer(note);

    let pdfBuffer;

    if (extension === ".pdf") {
      pdfBuffer = originalBuffer;
    } else {
      tempDirectory = await fsPromises.mkdtemp(
        path.join(os.tmpdir(), "campusconnect-preview-")
      );

      const inputPath = path.join(
        tempDirectory,
        `source${extension}`
      );

      const outputDirectory = path.join(
        tempDirectory,
        "output"
      );

      const profileDirectory = path.join(
        tempDirectory,
        "profile"
      );

      await fsPromises.mkdir(outputDirectory);
      await fsPromises.mkdir(profileDirectory);

      await fsPromises.writeFile(
        inputPath,
        originalBuffer
      );

      await convertToPdf(
        inputPath,
        outputDirectory,
        profileDirectory
      );

      const convertedPdfPath = path.join(
        outputDirectory,
        "source.pdf"
      );

      await fsPromises.access(convertedPdfPath);

      pdfBuffer = await fsPromises.readFile(
        convertedPdfPath
      );
    }

    res.set({
      "Content-Type": "application/pdf",
      "Content-Length": pdfBuffer.length,
      "Content-Disposition": 'inline; filename="document-preview.pdf"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff"
    });

    res.status(200).send(pdfBuffer);

  } catch (error) {
    console.error("Document preview error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to preview document. Please try downloading it."
    });

  } finally {
    if (tempDirectory) {
      try {
        await fsPromises.rm(tempDirectory, {
          recursive: true,
          force: true
        });
      } catch (cleanupError) {
        console.error(
          "Preview cleanup error:",
          cleanupError.message
        );
      }
    }
  }
};
