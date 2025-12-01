import express from "express";
import {
  uploadPhoto,
  getPhotos,
  getPhotosByTemplate,
  getPhotosByLayout,
  getImageFile,
  deletePhoto
} from "./controllers/photoController.js";
import {
  createOrder,
  getOrders,
  getOrdersByPhoto,
  updateOrderStatus,
  getDownloadPage
} from "./controllers/orderController.js";
import { printPhoto } from "./controllers/printController.js";
import { upload } from "./middleware/upload.js";
import { gifUpload } from "./middleware/gifUpload.js";
import { uploadGif } from "./controllers/gifController.js";
import { staticAuth } from "./middleware/authMiddleware.js";

const router = express.Router();

router.post("/upload-photo", upload.single("photo"), uploadPhoto);
router.post("/upload-gif", gifUpload.single("gif"), uploadGif);
router.get("/photos", getPhotos);
router.get("/photos/template/:templateName", getPhotosByTemplate);
router.get("/photos/layout/:layoutName", getPhotosByLayout);
router.delete("/photos/:id", deletePhoto);

//order routes
router.post("/orders", staticAuth, createOrder);
router.get("/orders", staticAuth, getOrders);
router.put("/orders/:orderId", staticAuth, updateOrderStatus);

router.post("/orders/:orderId/print", printPhoto);
router.get("/share/:orderId", getDownloadPage);

export default router;
