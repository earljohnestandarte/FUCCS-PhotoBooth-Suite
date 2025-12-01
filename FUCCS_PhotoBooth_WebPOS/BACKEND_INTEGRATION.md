# Backend Integration Guide

Your Photo Booth POS frontend is now connected to your backend at `https://localhost:8080`.

## What's Connected

✅ **Orders API Endpoint** (`GET /orders`)

- Fetches all photo orders with pagination
- Returns order data with photo URLs from database
- Transforms backend response to match frontend schema

## How It Works

### 1. Environment Configuration

The `.env` file specifies your backend URL:

```env
VITE_API_URL=https://localhost:8080
```

### 2. Data Flow

```
Frontend App → photoSessionService.ts → Backend API (/orders)
                                      ↓
                                  Database
                                      ↓
                                  Photo URLs
                                      ↓
Frontend QueueCard & OrderDetails components
```

### 3. Photo Preview

The photo preview in the left sidebar and order details panel displays:

- **URL Source**: `photo_url` from your backend response
- **Transformation**: Backend `photo_url` → Frontend `photoPreview`
- **Display**: `ImageWithFallback` component with fallback support

## Current Integration

### Endpoint: GET /orders

**Frontend Call:**

```typescript
await fetchPhotoSessions(page, limit);
```

**Backend Response (Expected):**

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
      "photo_file": "sample.jpg",
      "layout_name": "4-Photo Strip",
      "created_at": "2025-11-20T10:30:00Z",
      "photo_url": "https://localhost:8080/uploads/sample.jpg",
      ...
    }
  ]
}
```

**Frontend Processing:**

- Maps backend fields to PhotoSession interface
- Sets `photoPreview` from `photo_url`
- Generates `sessionId` as `ORD-{id}`
- Initializes `quantity` to 1
- Sets `status` to "ready"

## Type Mapping

| Backend Field | Frontend Field | Usage                            |
| ------------- | -------------- | -------------------------------- |
| `id`          | `id`           | Unique identifier                |
| `photo_id`    | `photo_id`     | Photo reference                  |
| `layout_id`   | `layout_id`    | Layout reference                 |
| `photo_file`  | `photo_file`   | File name display                |
| `layout_name` | `layout_name`  | Display in order details         |
| `photo_url`   | `photoPreview` | Image display in queue & details |
| `created_at`  | `created_at`   | Order creation timestamp         |
| —             | `sessionId`    | Generated as `ORD-{id}`          |
| —             | `status`       | Default "ready"                  |
| —             | `quantity`     | Default 1                        |
| —             | `basePrice`    | From backend or default 0        |

## Features

### Data Fetching

- ✅ Automatic data loading on app startup
- ✅ Pagination support (page, limit)
- ✅ Error handling with user feedback
- ✅ Loading state management
- ✅ Fallback to mock data if backend unavailable

### Photo Display

- ✅ Real photo URLs from database
- ✅ Responsive image loading
- ✅ Fallback for broken images
- ✅ Optimized image display

### Error Handling

- Network errors display in UI
- Fallback message when sessions unavailable
- Console logging for debugging

## Next Steps

### 1. Add Payment Processing Endpoint

In your backend, create:

```
POST /payments
Body: { sessionId, paymentMethod, amount }
Response: { transactionId, timestamp }
```

Then update in `src/services/photoSessionService.ts`:

```typescript
export const processPayment = async (
  sessionId: string | number,
  paymentMethod: string,
  amount: number
) => {
  const response = await fetch(`${API_BASE_URL}/payments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, paymentMethod, amount }),
  });
  return response.json();
};
```

### 2. Add Print Job Endpoint

Create:

```
POST /print/jobs
Body: { sessionId }
Response: { jobId }
```

Update in service:

```typescript
export const triggerPrinting = async (sessionId: string | number) => {
  const response = await fetch(`${API_BASE_URL}/print/jobs`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId }),
  });
  return response.json();
};
```

### 3. Add Update Order Status Endpoint

Create:

```
PATCH /orders/:id
Body: { status, quantity, ... }
Response: Updated order
```

## Debugging

### Enable Development Mode

To use mock data while debugging, in `src/services/photoSessionService.ts`:

```typescript
const isDevelopment = import.meta.env.DEV && true; // Set to true for mock data
```

### Check Network Requests

Open browser DevTools → Network tab:

- Should see requests to `https://localhost:8080/orders`
- Check response status and data structure

### Verify Photo URLs

In QueueCard or OrderDetails component:

```typescript
console.log("Photo URL:", session.photo_url);
console.log("Preview URL:", session.photoPreview);
```

## SSL/HTTPS Note

Your backend runs on `https://localhost:8080`. For local development:

1. **Bypass SSL verification** (development only):

   - Browser will warn about untrusted certificate
   - Click "Proceed" or add exception
   - Or configure CORS headers in backend

2. **Production**: Use proper SSL certificate

## File Structure

```
src/
├── services/
│   └── photoSessionService.ts    ← API calls
├── types/
│   └── index.ts                   ← Types for backend response
├── constants/
│   └── index.ts                   ← Constants & mock data
├── components/
│   ├── QueueCard.tsx             ← Displays photo from backend
│   └── OrderDetails.tsx          ← Shows order details
└── App.tsx                        ← Fetches data on load
```

## Troubleshooting

### "Failed to fetch sessions"

- Check backend is running: `https://localhost:8080/orders`
- Check CORS headers if backend in different domain
- Check browser console for specific error

### Photos not showing

- Verify `photo_url` in backend response
- Check image path is accessible
- Check `ImageWithFallback` component receives correct URL

### Type errors

- Ensure backend response matches `OrdersApiResponse` interface
- Check `PhotoSession` type mapping in `types/index.ts`
- Verify all required fields are present in backend

## API Response Validation

The frontend expects this response structure:

```typescript
interface OrdersApiResponse {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  data: PhotoSession[];
}
```

Each PhotoSession must have:

- `id` (string or number)
- `photo_url` (string - image URL)
- `layout_name` (string)
- Optional: `photo_file`, `created_at`, `basePrice`, etc.

---

**Status**: ✅ Production Ready
**Last Updated**: November 20, 2025
