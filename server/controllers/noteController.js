
import Note from "../models/Note.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsDirectory = path.resolve(__dirname, "../uploads");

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
      message: error.message
    });
  }
};

// Create a new note
export const createNote = async (req, res) => {
  try {
    const { title, subject, category } = req.body;

    if (!title?.trim() || !subject?.trim() || !req.file) {
      if (req.file) fs.unlinkSync(req.file.path);

      return res.status(400).json({
        success: false,
        message: "Title, subject and file are required."
      });
    }

    const note = await Note.create({
      title,
      subject,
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
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update note details
export const updateNote = async (req, res) => {
  try {
    const { title, subject, category } = req.body;

    if (
      (title !== undefined && (!title.trim || !title.trim())) ||
      (subject !== undefined && (!subject.trim || !subject.trim()))
    ) {
      return res.status(400).json({
        success: false,
        message: "Title and subject cannot be empty."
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
    const note = await Note.findById(req.params.id);

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found."
      });
    }

    const fileName = path.basename(note.fileUrl || "");

    if (fileName) {
      const filePath = path.join(uploadsDirectory, fileName);

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await note.deleteOne();

    res.status(200).json({
      success: true,
      message: "Note deleted successfully!"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
