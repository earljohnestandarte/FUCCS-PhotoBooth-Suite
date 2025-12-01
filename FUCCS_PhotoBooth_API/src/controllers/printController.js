import { exec } from "child_process";
import fs from "fs";
import path from "path";
import axios from "axios";
import https from "https"; // <-- import https
import { promisify } from "util";
import { pipeline } from "stream";
import sharp from "sharp";

const streamPipeline = promisify(pipeline);
const execPromise = promisify(exec);

const PRINTER_NAME = process.env.PRINTER_NAME || "Brother DCP-T730DW Printer"; 

// In printController.js (or wherever your printPhoto function is)

export const printPhoto = async (req, res) => {
  // Default quantity to 1 if not provided
  const { photoUrl, quantity = 1 } = req.body; 

  if (!photoUrl) {
    return res.status(400).json({ error: "No photo URL provided" });
  }

  try {
    const fileName = `print_${Date.now()}.jpg`;
    const tempFilePath = path.resolve("temp", fileName);

    if (!fs.existsSync(path.resolve("temp"))) {
      fs.mkdirSync(path.resolve("temp"));
    }

    console.log(`Downloading: ${photoUrl}`);

    const agent = new https.Agent({ rejectUnauthorized: false });
    const response = await axios.get(photoUrl, {
      responseType: "stream",
      httpsAgent: agent,
    });

    await streamPipeline(response.data, fs.createWriteStream(tempFilePath));
    console.log("Image downloaded. Sending to printer:", PRINTER_NAME);

    // --- FIX STARTS HERE ---

    if (process.platform === "win32") {
      // WINDOWS STRATEGY: LOOP WITH DELAY
      const command = `mspaint /pt "${tempFilePath}" "${PRINTER_NAME}"`;

      for (let i = 0; i < quantity; i++) {
        console.log(`Printing copy ${i + 1} of ${quantity}...`);
        await execPromise(command);
        
        // CRITICAL: Wait 3 seconds between jobs to let mspaint close completely
        // otherwise Windows will ignore the subsequent commands.
        if (i < quantity - 1) {
            await new Promise(resolve => setTimeout(resolve, 10000));
        }
      }

    } else {
      // MAC / LINUX STRATEGY: NATIVE FLAG
      // Use -n for number of copies. No loop needed!
      const command = `lp -n ${quantity} -d "${PRINTER_NAME}" "${tempFilePath}"`; 
      await execPromise(command);
    }

    // --- FIX ENDS HERE ---

    console.log(`Print job sent (${quantity} copies).`);

    // Cleanup
    setTimeout(() => {
      if (fs.existsSync(tempFilePath)) {
        fs.unlink(tempFilePath, (err) => {
          if (err) console.error("Cleanup error:", err);
        });
      }
    }, 10000);

    res.json({ message: `Print job sent (${quantity} copies)` });

  } catch (error) {
    console.error("Printing error:", error);
    res.status(500).json({ error: "Failed to print" });
  }
};

