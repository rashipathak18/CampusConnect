
import Note from "../models/Note.js";
import fs from "fs";
import path from "path";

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
