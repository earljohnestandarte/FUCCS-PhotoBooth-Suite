import { db } from "../config/db.js";
import path from "path";
import { fileURLToPath } from "url";
import { io } from "../app.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = process.env.BASE_URL || "http://localhost:8080";
const PUBLIC_URL = process.env.PUBLIC_URL || "http://localhost:8080/uploads";

export const uploadPhoto = async (req, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ error: "No file uploaded" });

    const { templateName, boothId, layoutName } = req.body;
    const fileName = file.filename;

    const [layoutRows] = await db.query(
      "SELECT id FROM photo_layouts WHERE layout_name = ? LIMIT 1",
      [layoutName || templateName || "default"]
    );

    const layoutId = layoutRows.length > 0 ? layoutRows[0].id : null;

    const [result] = await db.query(
      "INSERT INTO photos (template_name, booth_id, file_name, layout_id, created_at) VALUES (?, ?, ?, ?, NOW())",
      [templateName || "default", boothId || "booth1", fileName, layoutId]
    );

    const photoId = result.insertId;
    const fileUrl = `${BASE_URL}/uploads/${fileName}`;

    io.emit("newPhoto: updated", {
      message: "New photo uploaded",
      photoId,
      fileName,
      fileUrl,
      templateName,
      layoutId
    });

    res.json({
      message: "Photo uploaded successfully",
      fileName,
      fileUrl,
      photoId,
      layoutId
    });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ error: "Server error" });
  }
};


/**
 *  Get all photos (paginated)
 */
export const getPhotos = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const [rows] = await db.query(
      "SELECT * FROM photos ORDER BY created_at DESC LIMIT ? OFFSET ?",
      [limit, offset]
    );

    const [[{ total }]] = await db.query("SELECT COUNT(*) as total FROM photos");

    // Add full URL for each photo
    const data = rows.map((photo) => ({
      ...photo,
      file_url: `${BASE_URL}/uploads/${photo.file_name}`,
    }));

    res.json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data,
    });
  } catch (err) {
    console.error("Fetch error:", err);
    res.status(500).json({ error: "Failed to fetch photos" });
  }
};

/**
 * 🏷️ Get photos by template name (paginated)
 */
export const getPhotosByTemplate = async (req, res) => {
  try {
    const { templateName } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const [rows] = await db.query(
      "SELECT * FROM photos WHERE template_name = ? ORDER BY created_at DESC LIMIT ? OFFSET ?",
      [templateName, limit, offset]
    );

    const [[{ total }]] = await db.query(
      "SELECT COUNT(*) as total FROM photos WHERE template_name = ?",
      [templateName]
    );

    if (total === 0) {
      return res.status(404).json({ message: `No photos found for template: ${templateName}` });
    }

    const data = rows.map((photo) => ({
      ...photo,
      file_url: `${BASE_URL}/uploads/${photo.file_name}`,
      upload_url: PUBLIC_URL + `/${photo.file_name}`,
    }));

    res.json({
      template: templateName,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data,
    });
  } catch (err) {
    console.error("Template fetch error:", err);
    res.status(500).json({ error: "Failed to fetch photos by template" });
  }
};

export const getPhotosByLayout = async (req, res) => {
  try {
    const { layoutName } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    // 1️ Get layout_id from layout name
    const [layoutRows] = await db.query(
      "SELECT id FROM photo_layouts WHERE layout_name = ? LIMIT 1",
      [layoutName]
    );

    if (layoutRows.length === 0) {
      return res.status(404).json({ message: `Layout not found: ${layoutName}` });
    }

    const layoutId = layoutRows[0].id;

    // 2️ Fetch photos with this layout_id
    const [rows] = await db.query(
      "SELECT * FROM photos WHERE layout_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?",
      [layoutId, limit, offset]
    );

    const [[{ total }]] = await db.query(
      "SELECT COUNT(*) as total FROM photos WHERE layout_id = ?",
      [layoutId]
    );

    if (total === 0) {
      return res.status(404).json({ message: `No photos found for layout: ${layoutName}` });
    }

    const data = rows.map((photo) => ({
      ...photo,
      file_url: `${BASE_URL}/uploads/${photo.file_name}`,
    }));

    res.json({
      layout: layoutName,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data,
    });
  } catch (err) {
    console.error("Layout fetch error:", err);
    res.status(500).json({ error: "Failed to fetch photos by layout" });
  }
};


/**
 *  Serve image files directly (optional endpoint)
 */
export const getImageFile = async (req, res) => {
  try {
    const { fileName } = req.params;
    const absolutePath = path.join(__dirname, "../uploads", fileName);
    res.sendFile(absolutePath);
  } catch (err) {
    console.error("Get image error:", err);
    res.status(500).json({ error: "Failed to retrieve image" });
  }
};

/**
 *  Delete a photo (password protected)
 */
export const deletePhoto = async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    // Check password
    if (password !== "admin123") {
      return res.status(401).json({ error: "Invalid admin password" });
    }

    // Get photo details before deletion
    const [[photo]] = await db.query(
      "SELECT * FROM photos WHERE id = ?",
      [id]
    );

    if (!photo) {
      return res.status(404).json({ error: "Photo not found" });
    }

    // Delete file from filesystem
    const fs = await import('fs').then(module => module.default);
    const filePath = path.join(__dirname, "../uploads", photo.file_name);
    
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`Deleted file: ${filePath}`);
    } else {
      console.log(`File not found: ${filePath}`);
    }

    // Delete from database
    await db.query("DELETE FROM photos WHERE id = ?", [id]);

    res.json({ 
      message: "Photo deleted successfully",
      deletedPhoto: photo
    });
  } catch (err) {
    console.error("Delete error:", err);
    res.status(500).json({ error: "Failed to delete photo" });
  }
};
