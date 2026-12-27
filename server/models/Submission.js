
import mongoose from "mongoose";

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Assignment",
      required: true
    },

    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    fileName: {
      type: String,
      required: true
    },

    fileUrl: {
      type: String,
      required: true
    },

    // Local or Cloudinary storage
    storageProvider: {
      type: String,
      enum: ["local", "cloudinary"],
      default: "local"
    },

    // Cloudinary file identifiers
    cloudinaryPublicId: {
      type: String,
      default: null
    },

    cloudinaryAssetId: {
      type: String,
      default: null
    },

    // Cloudinary resource settings
    cloudinaryResourceType: {
      type: String,
      enum: ["image", "video", "raw"],
      default: "raw"
    },

    cloudinaryDeliveryType: {
      type: String,
      enum: ["upload", "private", "authenticated"],
      default: "authenticated"
    },

    submittedAt: {
      type: Date,
      default: Date.now
    },

    status: {
      type: String,
      enum: ["submitted", "graded"],
      default: "submitted"
    },

    marksAwarded: {
      type: Number,
      default: null,
      min: 0
    },

    feedback: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

// One submission per student per assignment.
// Resubmission updates the existing record.
submissionSchema.index(
  { assignment: 1, student: 1 },
  { unique: true }
);

const Submission = mongoose.model(
  "Submission",
  submissionSchema
);

export default Submission;
