import { PhotoSession } from "../types";

/**
 * Status configuration for UI display
 */
export const STATUS_CONFIG: Record<
  string,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "bg-cyan-100 text-cyan-700 border-cyan-300",
  },
  ready: {
    label: "Ready to Order",
    className: "bg-cyan-100 text-cyan-700 border-cyan-300",
  },
  paid: {
    label: "Paid",
    className: "bg-emerald-100 text-emerald-700 border-emerald-300",
  },
  completed: {
    label: "Completed",
    className: "bg-emerald-100 text-emerald-700 border-emerald-300",
  },
  processing: {
    label: "Processing",
    className: "bg-amber-100 text-amber-700 border-amber-300",
  },
  printing: {
    label: "Printing",
    className: "bg-amber-100 text-amber-700 border-amber-300",
  },
};

/**
 * Tax rate (8%)
 */
export const TAX_RATE = 0.08;

/**
 * Digital copy price
 */
export const DIGITAL_COPY_PRICE = 2.0;

/**
 * Mock/placeholder photo sessions for development
 * These are used as fallback when backend is unavailable
 * Backend is now the primary data source
 */
export const MOCK_SESSIONS: PhotoSession[] = [
  {
    id: 1,
    photo_id: 1,
    layout_id: 1,
    photo_file: "sample-photo-1.jpg",
    photo_url: "https://images.unsplash.com/photo-1727422612294-f95e92613f77?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaG90byUyMGJvb3RoJTIwc3RyaXAlMjBmcmllbmRzfGVufDF8fHx8MTc2MzUzMzYyOHww&ixlib=rb-4.1.0&q=80&w=1080",
    photoPreview: "https://images.unsplash.com/photo-1727422612294-f95e92613f77?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwaG90byUyMGJvb3RoJTIwc3RyaXAlMjBmcmllbmRzfGVufDF8fHx8MTc2MzUzMzYyOHww&ixlib=rb-4.1.0&q=80&w=1080",
    status: "ready",
    quantity: 1,
    layout_name: "Classic Strip 4-Photo",
    templateOverlay: "Birthday Bash 2025 Overlay",
    basePrice: 5.0,
    created_at: new Date().toISOString(),
  },
];

/**
 * Quantity selector constraints
 */
export const QUANTITY_LIMITS = {
  min: 1,
  max: 99,
};
