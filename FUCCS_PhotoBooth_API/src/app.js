import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import router from "./routes.js";
import path from "path";
import { fileURLToPath } from "url";
import https from "https";
// import http from "http";
import fs from "fs";
import { Server as SocketServer } from "socket.io";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS (configure if needed)
app.use(cors({
  origin: ["https://localhost:5173", "https://172.16.61.97:5173", "http://localhost:3000", "https://172.16.120.92:5173", "https://192.168.1.60:5173", "http://192.168.1.60:3000", "http://192.168.254.105:3000", "https://192.168.254.105:5173", "https://10.56.70.155:5173", "http://10.56.70.155:3000", "https://192.168.1.125:5173", "http://192.168.1.125:3000", "https://172.29.243.43:5173", "http://172.29.243.43:3000", "https://192.168.1.88:5173", "http://192.168.1.88:3000"],
  credentials: true,
}));

app.use(express.json());

// Serve landing page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Serve uploads folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/gifs", express.static(path.join(__dirname, "gifs")));
app.get("/uploads/:filename/download", (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(__dirname, "uploads", filename);

  // The res.download() method automatically sets the 
  // Content-Disposition: attachment header and manages the file stream.
  res.download(filePath, filename, (err) => {
    if (err) {
      // Check if headers were already sent (e.g., download failed)
      if (res.headersSent) {
        console.error(`Download failed for ${filename}:`, err.message);
      } else {
        // If the file wasn't found, send a 404
        res.status(404).send("File not found or access denied.");
      }
    }
  });
});
app.use("/", router);

// Load SSL certificates
const sslOptions = {
  key: fs.readFileSync(path.join(__dirname, "ssl_certs", "selfsigned.key")),
  cert: fs.readFileSync(path.join(__dirname, "ssl_certs", "selfsigned.crt")),
};

// Create HTTPS server
const PORT = process.env.PORT || 8080;
const server = https.createServer(sslOptions, app);

// this will initialize the websocket server 
export const io = new SocketServer(server, {
  cors: {
    origin: ["https://localhost:5173", "https://172.16.61.97:5173", "http://localhost:3000"],
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(` HTTPS Server running at https://localhost:${PORT}`);
  console.log(" Uploads served from:", path.join(__dirname, "uploads"));
});

// https.createServer(sslOptions, app).listen(PORT, () => {           this is remove since we are using server variable now
//   console.log(` HTTPS Server running at https://localhost:${PORT}`);
//   console.log(" Uploads served from:", path.join(__dirname, "uploads"));
// });

// // http.createServer(app).listen(PORT, () => { // <-- Use http.createServer
// //   console.log(` HTTP Server running at http://localhost:${PORT}`); // <-- Change URL
// //   console.log(" Uploads served from:", path.join(__dirname, "uploads"));
// // });
