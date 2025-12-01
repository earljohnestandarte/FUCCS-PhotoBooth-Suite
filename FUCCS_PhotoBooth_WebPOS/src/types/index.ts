/**
 * Photo Session and related types for the POS system
 */

export type OrderStatus = "ready" | "paid" | "printing";

/**
 * PhotoSession - represents an order from the backend
 * Maps directly to the database schema
 */
export interface PhotoSession {
  id: number;
  photo_id: number;
  layout_id: number;
  photo_file: string;
  photo_url: string;
  gif_url?: string | null;
  share_url?: string;
  layout_name: string;
  amount?: string | number;
  payment_method?: string | null;
  status?: "pending" | "completed" | "processing" | "ready" | "paid" | "printing";
  created_at?: string;
  updated_at?: string | null;
  completed_at?: string;
  // Mapped/derived fields for frontend
  photoPreview?: string;
  sessionId?: string;
  quantity?: number;
  basePrice?: number;
  templateOverlay?: string;
}

/**
 * Backend API response for /orders endpoint
 */
export interface OrdersApiResponse {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  data: PhotoSession[];
}

export interface OrderItem {
  sessionId: string;
  quantity: number;
  basePrice: number;
  digitalCopy: boolean;
  digitalCopyPrice: number;
  subtotal: number;
  tax: number;
  grandTotal: number;
}

export type PaymentMethod = "cash" | "card" | "qr" | null;

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  code?: string;
}

