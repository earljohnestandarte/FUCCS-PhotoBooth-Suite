import {
  PhotoSession,
  ApiResponse,
  OrdersApiResponse,
  PaymentMethod,
  OrderStatus
} from "../types";

import { MOCK_SESSIONS } from "../constants";

const API_BASE_URL = import.meta.env.VITE_API_URL || "https://localhost:8080";

console.log('API_BASE_URL:', API_BASE_URL);

const API_HEADERS = {
  "Content-Type": "application/json",
  "x-admin-password": "admin123",
};

/**
 * Fetch all photo sessions
 */
export const fetchPhotoSessions = async (
  page: number = 1,
  limit: number = 20
): Promise<ApiResponse<PhotoSession[]>> => {
  try {
    const isDevelopment = import.meta.env.DEV && false;
    if (isDevelopment) {
      return { success: true, data: MOCK_SESSIONS };
    }

    const response = await fetch(
      `${API_BASE_URL}/orders?page=${page}&limit=${limit}`,
      { 
        method: "GET", 
        headers: API_HEADERS
      }
    );

    if (!response.ok) {
      const bodyText = await response.text();
      throw new Error(`API error: ${response.status} - ${bodyText}`);
    }

    const apiResponse: OrdersApiResponse = await response.json();

    const transformedData: PhotoSession[] = apiResponse.data.map((order) => ({
      ...order,
      photoPreview: order.photo_url,
      sessionId: `ORD-${order.id}`,
      quantity: 1,
      basePrice:
        typeof order.amount === "string"
          ? parseFloat(order.amount)
          : order.amount || 0,
    }));

    return { success: true, data: transformedData };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Fetch failed",
    };
  }
};

/**
 * Update Order Status
 */
export const updateOrderStatus = async (
  orderId: string | number,
  status?: OrderStatus | string,
  paymentMethod?: PaymentMethod | string
): Promise<ApiResponse<any>> => {
  try {
    const cleanId = orderId.toString().replace("ORD-", "");

    let backendPaymentMethod =
      paymentMethod === "qr" ? "gcash" : paymentMethod;

    const body: Record<string, unknown> = {};

    if (status !== undefined && status !== "") {
      body.status = status;
    }

    if (
      backendPaymentMethod !== undefined &&
      backendPaymentMethod !== ""
    ) {
      body.payment_method = backendPaymentMethod;
    }

    const response = await fetch(`${API_BASE_URL}/orders/${cleanId}`, {
      method: "PUT",
      headers: API_HEADERS,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(errText || "Failed to update status");
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error("updateOrderStatus error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Update failed",
    };
  }
};

/**
 * Trigger Physical Printing
 */
export const triggerPrinting = async (
  orderId: string | number,
  photoUrl: string,
  quantity: number = 1
): Promise<ApiResponse<{ message: string }>> => {
  try {
    const cleanId = orderId.toString().replace("ORD-", "");

    const response = await fetch(`${API_BASE_URL}/orders/${cleanId}/print`, {
      method: "POST",
      headers: API_HEADERS,
      body: JSON.stringify({ photoUrl, quantity }),
    });

    if (!response.ok) {
      throw new Error("Printer server error");
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    console.error("triggerPrinting error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Print job failed",
    };
  }
};

/**
 * Alias for backward compatibility
 */
export const updatePhotoSession = async (
  id: string | number,
  updates: Partial<PhotoSession>
): Promise<ApiResponse<any>> => {
  return updateOrderStatus(
    id,
    updates.status,
    updates.payment_method
  );
};
