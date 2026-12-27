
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

    // Existing local file URL or Cloudinary secure URL
    fileUrl: {
      type: String,
      default: ""
    },

    // Storage provider
    storageProvider: {
      type: String,
      enum: ["local", "cloudinary"],
      default: "local"
    },

    // Cloudinary identifiers
    cloudinaryPublicId: {
      type: String,
      default: null
    },

    cloudinaryAssetId: {
      type: String,
      default: null
    },

    // Cloudinary resource and delivery settings
    cloudinaryResourceType: {
      type: String,
      enum: ["image", "video", "raw"],
      default: "raw"
    },

    cloudinaryDeliveryType: {
      type: String,
      enum: ["upload", "private", "authenticated"],
      default: "authenticated"
    }
  },
  {
    timestamps: true
  }
);

const Note = mongoose.model("Note", noteSchema);

export default Note;
