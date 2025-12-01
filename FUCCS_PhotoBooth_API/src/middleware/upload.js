import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Always store in one folder: /uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, "../uploads");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const template = req.body.templateName || "default";
    const booth = req.body.boothId || "booth1";
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const ext = path.extname(file.originalname);
    cb(null, `${template}_${booth}_${timestamp}${ext}`);
  },
});

export const upload = multer({ storage });
