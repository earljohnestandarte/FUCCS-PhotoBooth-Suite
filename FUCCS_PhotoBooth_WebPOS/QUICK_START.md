#!/bin/bash

# Quick Start Guide - Photo Booth POS Frontend

## 📋 Prerequisites

# - Node.js 18+ installed

# - Backend running at https://localhost:8080

# - Database populated with photo orders

## 🚀 Installation & Development

# 1. Install dependencies (only first time)

npm install

# 2. Start development server

npm run dev

# Server will be available at: http://localhost:5173

## 🏗️ Build for Production

npm run build

# Output will be in ./build directory

## 📊 Environment Variables

# .env file contains:

# VITE_API_URL=https://localhost:8080

# To change backend URL, edit .env

## 🔍 Debugging

# Check backend connectivity:

# Open browser DevTools → Network tab

# Look for requests to https://localhost:8080/orders

# View API response:

# In browser console:

console.log("Check Network tab for API responses");

# Enable mock data (for testing without backend):

# In src/services/photoSessionService.ts line 28:

# Change: const isDevelopment = import.meta.env.DEV && false;

# To: const isDevelopment = import.meta.env.DEV && true;

## 📁 Project Structure

src/
├── App.tsx # Main app, fetches orders
├── main.tsx # Entry point
├── index.css # Global styles
├── components/
│ ├── QueueCard.tsx # Left sidebar order card
│ ├── OrderDetails.tsx # Right panel order details
│ ├── QuantitySelector.tsx # Quantity adjuster
│ ├── figma/
│ │ └── ImageWithFallback.tsx
│ └── ui/ # UI component library
├── services/
│ └── photoSessionService.ts # API calls
├── types/
│ └── index.ts # TypeScript types
├── constants/
│ └── index.ts # Constants & mock data
└── styles/
└── globals.css # CSS variables

## 🔌 API Endpoints

### GET /orders (Implemented)

Fetch all photo orders with pagination

Response format:

```json
{
  "page": 1,
  "limit": 20,
  "total": 100,
  "totalPages": 5,
  "data": [
    {
      "id": 1,
      "photo_id": 123,
      "layout_id": 456,
      "photo_file": "photo.jpg",
      "layout_name": "4-Photo Strip",
      "photo_url": "https://localhost:8080/uploads/photo.jpg",
      "created_at": "2025-11-20T10:30:00Z"
    }
  ]
}
```

### TODO Endpoints (Not yet implemented)

- POST /payments
- POST /print/jobs
- PATCH /orders/:id

## 🎨 UI Components

- Queue Card: Shows order thumbnail, ID, quantity, status
- Order Details: Shows full photo, metadata, options, checkout
- Quantity Selector: +/- buttons to adjust quantity
- Status Badges: Color-coded order status

## 🛠️ Troubleshooting

### Photo not loading

1. Check photo_url in backend response
2. Verify image exists on backend
3. Check browser CORS settings

### API not connecting

1. Verify backend is running
2. Check VITE_API_URL in .env
3. Check browser DevTools → Network tab

### TypeScript errors

1. Run: npm install
2. Check tsconfig.json
3. Ensure all types match backend response

## 📞 Support

Check documentation:

- BACKEND_INTEGRATION.md - Backend connection details
- API_SETUP_GUIDE.md - General API setup
- INTEGRATION_SUMMARY.md - Summary of changes

---

Last Updated: November 20, 2025
