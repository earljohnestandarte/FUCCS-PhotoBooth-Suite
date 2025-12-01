# API Configuration Guide

This document provides a guide for integrating your backend API with the Photo Booth POS system.

## Project Structure

The project is now organized for clean API integration:

```
src/
├── types/
│   └── index.ts          # Central type definitions
├── constants/
│   └── index.ts          # Mock data & configuration constants
├── services/
│   └── photoSessionService.ts  # API service layer (mock implementations)
├── components/
│   ├── QueueCard.tsx
│   ├── OrderDetails.tsx
│   ├── QuantitySelector.tsx
│   └── ui/               # UI component library
├── App.tsx
└── main.tsx
```

## Key Features

### 1. **Type-Safe Architecture**

- All types are centralized in `src/types/index.ts`
- Strong TypeScript support with proper interfaces
- API response types for error handling

### 2. **Service Layer Pattern**

- `src/services/photoSessionService.ts` provides all API calls
- Currently uses mock data for development
- Easy to replace with real API endpoints

### 3. **Constants & Configuration**

- `src/constants/index.ts` contains:
  - Status configurations for UI display
  - Tax rate, pricing, and business logic constants
  - Mock data for development (easily swapped for API calls)
  - Quantity limits and other configurable values

## Connecting to Your Backend

### Step 1: Set Up Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_URL=http://localhost:3000/api
VITE_API_KEY=your-api-key-here
```

Update `src/services/photoSessionService.ts` to use it:

```typescript
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3000/api";
```

### Step 2: Implement API Endpoints

Replace mock implementations in `src/services/photoSessionService.ts`. Each function has TODO comments:

#### Example: `fetchPhotoSessions`

```typescript
export const fetchPhotoSessions = async (): Promise<
  ApiResponse<PhotoSession[]>
> => {
  try {
    const response = await fetch(`${API_BASE_URL}/sessions`);
    if (!response.ok) throw new Error("Failed to fetch sessions");
    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
};
```

### Step 3: Update Components to Use Service Layer

The components are already set up to work with the service layer. Update hooks usage:

```typescript
import { useEffect, useState } from "react";
import { fetchPhotoSessions } from "./services/photoSessionService";
import { PhotoSession } from "./types";

export default function App() {
  const [sessions, setSessions] = useState<PhotoSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSessions = async () => {
      const response = await fetchPhotoSessions();
      if (response.success) {
        setSessions(response.data || []);
      }
      setLoading(false);
    };
    loadSessions();
  }, []);

  // ... rest of component
}
```

## API Endpoint Requirements

Your backend should provide these endpoints:

### GET `/sessions`

Fetch all pending photo sessions

```typescript
Response: PhotoSession[]
```

### GET `/sessions/:id`

Fetch a specific session

```typescript
Response: PhotoSession;
```

### PATCH `/sessions/:id`

Update a session (status, quantity, etc.)

```typescript
Body: Partial<PhotoSession>;
Response: PhotoSession;
```

### POST `/payments`

Process a payment transaction

```typescript
Body: {
  sessionId: string;
  paymentMethod: "cash" | "card" | "qr";
  amount: number;
}
Response: {
  transactionId: string;
  timestamp: string;
}
```

### POST `/print/jobs`

Trigger printing for a session

```typescript
Body: {
  sessionId: string;
}
Response: {
  jobId: string;
}
```

## Types Reference

### PhotoSession

```typescript
interface PhotoSession {
  id: string;
  sessionId: string;
  photoPreview: string;
  status: "ready" | "paid" | "printing";
  quantity: number;
  layoutName: string;
  templateOverlay: string;
  basePrice: number;
  createdAt?: string;
  completedAt?: string;
}
```

### ApiResponse

```typescript
interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
```

## Error Handling

All service functions return `ApiResponse` objects with success/error status:

```typescript
const response = await fetchPhotoSessions();

if (response.success) {
  console.log("Sessions loaded:", response.data);
} else {
  console.error("Error:", response.error);
}
```

## Path Aliases (Optional)

The project includes TypeScript path aliases for cleaner imports:

```typescript
// Instead of:
import { PhotoSession } from "../../../types";

// Use:
import { PhotoSession } from "@types";
import { fetchPhotoSessions } from "@services/photoSessionService";
```

Available aliases:

- `@/*` → `src/*`
- `@components/*` → `src/components/*`
- `@services/*` → `src/services/*`
- `@types/*` → `src/types/*`
- `@constants/*` → `src/constants/*`
- `@utils/*` → `src/utils/*`

## Mock Data

Currently using mock data in `src/constants/index.ts`. Replace `MOCK_SESSIONS` with real API calls:

```typescript
// Before: Using mock data
const sessions = MOCK_SESSIONS;

// After: Using API service
const response = await fetchPhotoSessions();
const sessions = response.success ? response.data : [];
```

## Development & Testing

### Run Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

### Verify No TypeScript Errors

All TypeScript errors are now resolved with proper type definitions and `tsconfig.json`.

## Next Steps

1. Configure environment variables
2. Implement API endpoints in `src/services/photoSessionService.ts`
3. Update App.tsx to fetch data from service layer
4. Test with your backend
5. Add authentication headers if needed
6. Implement error handling UI feedback
