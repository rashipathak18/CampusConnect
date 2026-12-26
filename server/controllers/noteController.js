
import Note from "../models/Note.js";
import fs from "fs";
import fsPromises from "fs/promises";
import path from "path";
import os from "os";
import mongoose from "mongoose";
import { spawn } from "child_process";
import { fileURLToPath, pathToFileURL } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadsDirectory = path.resolve(__dirname, "../uploads");

const libreOfficeExecutable =
  process.env.LIBREOFFICE_PATH ||
  (process.platform === "win32"
    ? "C:\\Program Files\\LibreOffice\\program\\soffice.com"
    : "soffice");

const allowedExtensions = [
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx"
];

// Get safe uploaded file path
function getNoteFilePath(fileUrl) {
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

// Remove uploaded file
async function removeUploadedFile(fileUrl) {
  const filePath = getNoteFilePath(fileUrl);

  if (!filePath) return;

  await fsPromises.rm(filePath, { force: true });
}

// Convert Office documents to PDF
function convertToPdf(inputPath, outputDirectory, profileDirectory) {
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

    const child = spawn(libreOfficeExecutable, args, {
      windowsHide: true,
      stdio: ["ignore", "ignore", "pipe"]
    });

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
    const notes = await Note.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: notes.length,
      notes
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load notes."
    });
  }
};

// Create a new note
export const createNote = async (req, res) => {
  try {
    const { title, subject, category } = req.body;

    if (
      typeof title !== "string" ||
      typeof subject !== "string" ||
      !title.trim() ||
      !subject.trim() ||
      !req.file
    ) {
      if (req.file) {
        await fsPromises.rm(req.file.path, { force: true });
      }

      return res.status(400).json({
        success: false,
        message: "Title, subject and file are required."
      });
    }

    const note = await Note.create({
      title: title.trim(),
      subject: subject.trim(),
      category,
      fileName: req.file.originalname,
      fileUrl: `/uploads/${req.file.filename}`
    });

    res.status(201).json({
      success: true,
      message: "Note uploaded successfully!",
      note
    });

  } catch (error) {
    if (req.file) {
      await fsPromises.rm(req.file.path, { force: true });
    }

    res.status(500).json({
      success: false,
      message: "Unable to upload note."
    });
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

// Delete note and uploaded file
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
    await removeUploadedFile(note.fileUrl);

    res.status(200).json({
      success: true,
      message: "Note deleted successfully!"
    });

  } catch (error) {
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

    const filePath = getNoteFilePath(note.fileUrl);

    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "Note file not found."
      });
    }

    res.download(
      filePath,
      path.basename(note.fileName),
      (error) => {
        if (error && !res.headersSent) {
          res.status(500).json({
            success: false,
            message: "Unable to download note."
          });
        }
      }
    );

  } catch (error) {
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

    const extension = path.extname(note.fileName || "").toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      return res.status(415).json({
        success: false,
        message: "Unsupported document format."
      });
    }

    const filePath = getNoteFilePath(note.fileUrl);

    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: "Document file not found."
      });
    }

    let pdfBuffer;

    // PDF can be previewed directly
    if (extension === ".pdf") {
      pdfBuffer = await fsPromises.readFile(filePath);
    } else {
      // Office files are converted into PDF
      tempDirectory = await fsPromises.mkdtemp(
        path.join(os.tmpdir(), "campusconnect-preview-")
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

      await convertToPdf(
        filePath,
        outputDirectory,
        profileDirectory
      );

      const convertedPdfPath = path.join(
        outputDirectory,
        `${path.parse(filePath).name}.pdf`
      );

      await fsPromises.access(convertedPdfPath);

      pdfBuffer = await fsPromises.readFile(convertedPdfPath);
    }

    res.set({
      "Content-Type": "application/pdf",
      "Content-Disposition": 'inline; filename="document-preview.pdf"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff"
    });

    return res.status(200).send(pdfBuffer);

  } catch (error) {
    console.error("Document preview error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to preview document. Please download it instead."
    });

  } finally {
    if (tempDirectory) {
      try {
        await fsPromises.rm(tempDirectory, {
          recursive: true,
          force: true
        });
      } catch (cleanupError) {
        console.error("Preview cleanup failed:", cleanupError.message);
      }
    }
  }
};
