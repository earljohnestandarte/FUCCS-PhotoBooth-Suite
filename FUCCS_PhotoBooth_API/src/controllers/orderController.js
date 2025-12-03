import { db } from "../config/db.js"; // your database connection
import { io } from "../app.js";

const BASE_URL = process.env.BASE_URL || "http://localhost:8080";
import { getLocalIpAddress } from "../utils/network.js";

const publicUrl = process.env.PUBLIC_URL || null;

// 1️ Create a new order
export const createOrder = async (req, res) => {
  try {
    const { photoId } = req.body;

    if (!photoId) {
      return res.status(400).json({ error: "photoId is required" });
    }

    const [photoRows] = await db.query(
      "SELECT layout_id FROM photos WHERE id = ? LIMIT 1",
      [photoId]
    );

    if (!photoRows.length || !photoRows[0].layout_id) {
      return res.status(400).json({ error: "Photo does not have an associated layout" });
    }

    const layoutId = photoRows[0].layout_id;

    // Get price from layout
    const [layoutRows] = await db.query(
      "SELECT price FROM photo_layouts WHERE id = ? LIMIT 1",
      [layoutId]
    );

    console.log("Layout rows:", layoutRows.length);

    if (!layoutRows.length) {
      return res.status(404).json({ error: "Layout not found" });
    }

    const amount = layoutRows[0].price;
    console.log("Order amount:", amount);




    // Insert order
    const [result] = await db.query(
      "INSERT INTO orders (photo_id, layout_id, amount, status, created_at) VALUES (?, ?, ?, 'pending', NOW())",
      [photoId, layoutId, amount]
    );

    //implement websocket
    io.emit("newOrder: created", {
      message: "New order created",
      orderId: result.insertId,
      photoId,
      layoutId,
      amount,
      status: "pending",
    });


    res.status(201).json({
      message: "Order created successfully",
      orderId: result.insertId,
      photoId,
      layoutId,
      amount,
      status: "pending",
    });
  } catch (err) {
    console.error("Create order error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// 2️ Get all orders (with optional pagination)
export const getOrders = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const [rows] = await db.query(
      `SELECT o.*, p.file_name AS photo_file, p.gif_file, l.layout_name 
       FROM orders o
       JOIN photos p ON o.photo_id = p.id
       JOIN photo_layouts l ON o.layout_id = l.id
       ORDER BY o.created_at DESC
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    const [[{ total }]] = await db.query("SELECT COUNT(*) as total FROM orders");

    // Build a safe base URL for the current request (dev-friendly)
    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;

    // Dynamic Public URL detection
    const localIp = getLocalIpAddress();
    const port = process.env.PORT || 8080;
    const dynamicPublicUrl = `${req.protocol}://${localIp}:${port}`;

    const PUBLIC_URL = process.env.PUBLIC_URL || dynamicPublicUrl; // portforwarded url for public access

    res.json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data: rows.map((order) => ({
        ...order,
        photo_url: `${baseUrl}/uploads/${order.photo_file}`,
        gif_url: order.gif_file ? `${baseUrl}/gifs/${order.gif_file}` : null,
        download_url: `${PUBLIC_URL}/uploads/${order.photo_file}/download`,
        share_url: `${PUBLIC_URL}/share/${order.id}`,
      })),
    });
  } catch (err) {
    console.error("Get orders error:", err);
    // return the error message in dev to help debugging (remove in production)
    res.status(500).json({ error: err && err.message ? err.message : "Server error" });
  }
};

// 3️ Update order status
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, payment_method } = req.body;

    const validStatuses = ["pending", "paid", "printing", "completed"];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const validPaymentMethods = ["cash", "gcash"];
    if (payment_method && !validPaymentMethods.includes(payment_method)) {
      return res.status(400).json({ error: "Invalid payment method" });
    }

    const updates = [];
    const values = [];

    if (status) {
      updates.push("status = ?");
      values.push(status);
    }

    if (payment_method) {
      updates.push("payment_method = ?");
      values.push(payment_method);
    }

    // If nothing to update, return early
    if (updates.length === 0) {
      return res.status(400).json({ error: "No fields provided for update" });
    }

    updates.push("updated_at = NOW()");

    // Add orderId to the end of the values array for the WHERE clause
    values.push(orderId);

    const query = `UPDATE orders SET ${updates.join(", ")} WHERE id = ?`;

    const [result] = await db.query(query, values);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({
      message: "Order updated",
      orderId,
      updates: { status, payment_method }
    });

  } catch (err) {
    console.error("Update order status error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// 4️ Optional: Get orders by photo
export const getOrdersByPhoto = async (req, res) => {
  try {
    const { photoId } = req.params;

    const [rows] = await db.query(
      `SELECT o.*, l.layout_name, p.file_name AS photo_file
       FROM orders o
       JOIN photo_layouts l ON o.layout_id = l.id
       JOIN photos p ON o.photo_id = p.id
       WHERE o.photo_id = ?
       ORDER BY o.created_at DESC`,
      [photoId]
    );

    res.json(
      rows.map((order) => ({
        ...order,
        photo_url: `${BASE_URL}/uploads/${order.photo_file}`,
      }))
    );
  } catch (err) {
    console.error("Get orders by photo error:", err);
    res.status(500).json({ error: "Server error" });
  }
};

// 5️ Serve Download Page
export const getDownloadPage = async (req, res) => {
  try {
    const { orderId } = req.params;

    const [rows] = await db.query(
      `SELECT o.*, p.file_name AS photo_file, p.gif_file
       FROM orders o
       JOIN photos p ON o.photo_id = p.id
       WHERE o.id = ?`,
      [orderId]
    );

    if (rows.length === 0) {
      return res.status(404).send("Order not found");
    }

    const order = rows[0];
    const baseUrl = process.env.BASE_URL || `${req.protocol}://${req.get('host')}`;

    // Dynamic Public URL detection for download page assets if needed, 
    // but usually relative paths or baseUrl is fine for internal assets.
    // However, if we want to show the share URL on the page itself, we might need it.
    // For now, we just use baseUrl for the image sources which is correct (relative to the server).

    const photoUrl = `${publicUrl}/uploads/${order.photo_file}`;
    const gifUrl = order.gif_file ? `${publicUrl}/gifs/${order.gif_file}` : null;

    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Your Photos | FUCCS Photobooth</title>
        <style>
          :root {
            --bg-color: #09090b;
            --card-bg: #18181b;
            --text-primary: #fafafa;
            --text-secondary: #a1a1aa;
            --accent-color: #0d9488;
            --accent-hover: #115e59;
            --border-color: #27272a;
          }
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";
            background-color: var(--bg-color);
            color: var(--text-primary);
            display: flex;
            justify-content: center;
            min-height: 100vh;
            padding: 20px;
            line-height: 1.5;
          }
          .container {
            width: 100%;
            max-width: 480px;
            margin: auto;
          }
          .header {
            text-align: center;
            margin-bottom: 32px;
          }
          .header h1 {
            font-size: 24px;
            font-weight: 700;
            margin-bottom: 8px;
            background: linear-gradient(to right, #2dd4bf, #0d9488);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
          }
          .header p {
            color: var(--text-secondary);
            font-size: 14px;
          }
          .media-card {
            background-color: var(--card-bg);
            border: 1px solid var(--border-color);
            border-radius: 16px;
            padding: 16px;
            margin-bottom: 24px;
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
          }
          .media-preview {
            width: 100%;
            border-radius: 8px;
            display: block;
            margin-bottom: 16px;
            box-shadow: 0 1px 3px rgba(0,0,0,0.1);
          }
          .btn {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
            background-color: var(--accent-color);
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 600;
            font-size: 14px;
            transition: all 0.2s ease;
            gap: 8px;
          }
          .btn:hover {
            background-color: var(--accent-hover);
            transform: translateY(-1px);
          }
          .btn:active {
            transform: translateY(0);
          }
          .btn svg {
            width: 18px;
            height: 18px;
          }
          .footer {
            text-align: center;
            color: var(--text-secondary);
            font-size: 12px;
            margin-top: 40px;
            padding-bottom: 20px;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Your Memories</h1>
            <p>Thank you for celebrating with us!</p>
          </div>
          
          <div class="media-card">
            <img src="${photoUrl}" alt="Photostrip" class="media-preview">
            <a href="${photoUrl}" download class="btn">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M7.5 12L12 16.5m0 0L16.5 12M12 16.5V3" />
              </svg>
              Download Photo
            </a>
          </div>

          ${gifUrl ? `
          <div class="media-card">
            <img src="${gifUrl}" alt="GIF" class="media-preview">
            <a href="${gifUrl}" download class="btn">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M7.5 12L12 16.5m0 0L16.5 12M12 16.5V3" />
              </svg>
              Download GIF
            </a>
          </div>
          ` : ''}
          
          <div class="footer">
            <p>&copy; 2025 FUCCS Photobooth</p>
          </div>
        </div>
      </body>
      </html>
    `;

    res.send(html);
  } catch (err) {
    console.error("Get download page error:", err);
    res.status(500).send("Server error");
  }
};
