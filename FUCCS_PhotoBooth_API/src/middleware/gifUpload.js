import multer from "multer";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Store in a separate folder: /gifs
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        console.log('gifUpload middleware: destination called');
        const uploadDir = path.join(__dirname, "../gifs");
        console.log('gifUpload middleware: uploadDir', uploadDir);
        if (!fs.existsSync(uploadDir)) {
            console.log('gifUpload middleware: creating directory');
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const template = req.body.templateName || "default";
        const booth = req.body.boothId || "booth1";
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        const ext = ".gif"; // Force .gif extension
        cb(null, `${template}_${booth}_${timestamp}${ext}`);
    },
});

export const gifUpload = multer({ storage });
