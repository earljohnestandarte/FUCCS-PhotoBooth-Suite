# Photobooth Backend Service

A lightweight **Express + MySQL** backend for managing photo uploads from a photobooth app.  
It supports automatic directory creation, template-based image storage, and paginated retrieval.

---

## Features

- Upload photos by **template name** and **booth ID**
- Automatic folder creation for each template
- Stores image metadata in **MySQL**
- Provides **paginated** photo retrieval
- Serves static images for frontend display (TV collage or dashboard)

---

## Project Structure

```
photobooth-backend/
├── src/
│   ├── app.js                  # Main server file
│   ├── routes.js               # API routes
│   ├── config/
│   │   └── db.js               # MySQL connection
│   ├── controllers/
│   │   └── photoController.js  # Upload & fetch logic
│   ├── middleware/
│   │   └── upload.js           # Multer file storage configuration
├── ├── uploads/                # Uploaded photos (auto-generated)
|                  
├── .env                        # Environment variables
├── .gitignore
├── package.json
└── README.md
```

---

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```
PORT=8080
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=yourpassword
DB_NAME=photobooth_db
```

### 3. Run the Server
```bash
npm start
```
Server runs at:  
👉 http://localhost:8080

---

## API Endpoints

### **POST /upload-photo**
Uploads a new photo and saves its metadata.

**Form Data:**
| Field | Type | Required | Description |
|-------|------|-----------|-------------|
| `photo` | File | ✅ | The image file |
| `templateName` | String | ✅ | Template name (e.g., event name) |
| `boothId` | String | ✅ | Booth identifier |
| `layoutName` | String | ✅ | Layout Identifier (e.g., strip-2x6-4photos)

**Response Example:**
```json
{
  "message": "Photo uploaded successfully",
  "filePath": "/uploads/FUCCS/FUCCS_booth1_2025-10-29T03-11-11-519Z.jpg",
  "fileUrl": "http://localhost:8080/uploads/default_booth1_2025-11-19T05-29-46-085Z.jpg",
  "layoutId": 1
}
```

---

### **GET /photos**
Fetch all photos with pagination.

**Query Parameters:**
| Param | Type | Default | Description |
|--------|------|----------|-------------|
| `page` | Number | 1 | Current page |
| `limit` | Number | 10 | Photos per page |

**Example Request:**
```
GET /photos?page=1&limit=5
```

**Response:**
```json
{
  "page": 1,
  "limit": 5,
  "total": 23,
  "totalPages": 5,
  "data": [
    {
      "id": 3,
      "template_name": "FUCCS",
      "booth_id": "booth1",
      "file_path": "/uploads/FUCCS/FUCCS_booth1_2025-10-29T03-11-11-519Z.jpg",
      "created_at": "2025-10-29T03:11:11.000Z"
    }
  ]
}
```

---

### **GET /photos/template/:templateName**
Fetch photos by template name with pagination.

**Example Request:**
```
GET /photos/template/FUCCS?page=2&limit=10
```

**Response:**
```json
{
  "template": "FUCCS",
  "page": 2,
  "limit": 10,
  "total": 43,
  "totalPages": 5,
  "data": [...]
}
```

---

## Database Schema

```sql
CREATE TABLE photos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  template_name VARCHAR(255),
  booth_id VARCHAR(255),
  file_path VARCHAR(512),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## Static File Access

Uploaded photos are available via:
```
http://localhost:8080/uploads/<filename>
```

Example:
```
http://localhost:8080/uploads/FUCCS_booth1_2025-10-29T03-11-11-519Z.jpg
```

Downloaded photos are available via:
```
http://localhost:8080/download/<filename>
```

Example:
```
http://localhost:8080/download/FUCCS_booth1_2025-10-29T03-11-11-519Z.jpg
```

---

## License

MIT License © 2025 SHIFT
