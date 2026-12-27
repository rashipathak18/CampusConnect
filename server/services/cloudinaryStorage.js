
import path from "path";
import { randomUUID } from "crypto";

import {
  cloudinary,
  checkCloudinaryConfig
} from "../config/cloudinary.js";

// Upload a document to authenticated Cloudinary storage
export async function uploadDocument({
  filePath,
  originalName,
  folder
}) {
  checkCloudinaryConfig();

  if (!filePath || !originalName) {
    throw new Error("File path and filename are required.");
  }

  const allowedFolders = [
    "notes",
    "submissions"
  ];

  if (!allowedFolders.includes(folder)) {
    throw new Error("Invalid Cloudinary storage folder.");
  }

  const extension = path.extname(originalName).toLowerCase();

  const allowedExtensions = [
    ".pdf",
    ".doc",
    ".docx",
    ".ppt",
    ".pptx"
  ];

  if (!allowedExtensions.includes(extension)) {
    throw new Error("Unsupported document format.");
  }

  // Raw assets must include the file extension in public_id.
  const publicId = `${randomUUID()}${extension}`;

  const result = await cloudinary.uploader.upload(
    filePath,
    {
      resource_type: "raw",
      type: "authenticated",
      public_id: publicId,
      asset_folder: `campusconnect/${folder}`,
      display_name: path.parse(originalName).name.slice(0, 255),
      use_filename: false,
      unique_filename: false,
      overwrite: false
    }
  );

  return {
    fileUrl: result.secure_url,
    publicId: result.public_id,
    assetId: result.asset_id,
    resourceType: result.resource_type,
    deliveryType: result.type
  };
}

// Delete an authenticated Cloudinary document
export async function deleteCloudinaryDocument({
  publicId,
  resourceType = "raw",
  deliveryType = "authenticated"
}) {
  if (!publicId) return;

  checkCloudinaryConfig();

  const result = await cloudinary.uploader.destroy(
    publicId,
    {
      resource_type: resourceType,
      type: deliveryType,
      invalidate: true
    }
  );

  if (
    result.result !== "ok" &&
    result.result !== "not found"
  ) {
    throw new Error("Unable to delete Cloudinary document.");
  }

  return result;
}

// Generate a short-lived authenticated download URL.
// Keep this URL on the server; never store or expose it permanently.
export function getPrivateDocumentUrl({
  publicId,
  format,
  resourceType = "raw",
  deliveryType = "authenticated",
  expiresInSeconds = 60,
  attachment = false
}) {
  checkCloudinaryConfig();

  const expiresAt =
    Math.floor(Date.now() / 1000) + expiresInSeconds;

  return cloudinary.utils.private_download_url(
    publicId,
    format,
    {
      resource_type: resourceType,
      type: deliveryType,
      expires_at: expiresAt,
      attachment
    }
  );
}
