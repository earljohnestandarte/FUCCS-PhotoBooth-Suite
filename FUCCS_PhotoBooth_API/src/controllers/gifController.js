import { db } from "../config/db.js";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = process.env.BASE_URL || "http://localhost:8080";

export const uploadGif = async (req, res) => {
    try {
        console.log('gifController: uploadGif called');
        console.log('gifController: req.body', req.body);
        console.log('gifController: req.file', req.file);
        const file = req.file;
        if (!file) {
            console.error('gifController: No GIF uploaded');
            return res.status(400).json({ error: "No GIF uploaded" });
        }

        const { templateName, boothId, photoId } = req.body;
        const fileName = file.filename;
        const fileUrl = `${BASE_URL}/gifs/${fileName}`;

        console.log(`GIF saved: ${fileName}`);

        if (photoId) {
            console.log(`Linking GIF to photoId: ${photoId}`);
            await db.query("UPDATE photos SET gif_file = ? WHERE id = ?", [fileName, photoId]);
        } else {
            console.warn("No photoId provided for GIF upload, skipping DB update");
        }

        res.json({
            message: "GIF uploaded successfully",
            fileName,
            fileUrl
        });
    } catch (err) {
        console.error("GIF Upload error:", err);
        res.status(500).json({ error: "Server error" });
    }
};
