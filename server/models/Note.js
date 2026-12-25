
import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    subject: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      enum: ["Notes", "Assignments", "Practical"],
      default: "Notes"
    },
    fileName: {
      type: String,
      required: true
    },
    fileUrl: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

const Note = mongoose.model("Note", noteSchema);

export default Note;
