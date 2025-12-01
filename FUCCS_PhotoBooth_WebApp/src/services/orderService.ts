import axios from 'axios';
import { API_ENDPOINTS, PHOTOBOOTH_CONFIG } from '../config/api';

export interface UploadPhotoResponse {
  message: string;
  fileName: string;
  fileUrl: string;
  photoId?: number; // Optional since backend may not always return it
  layoutId?: number;
}

export interface CreateOrderResponse {
  message: string;
  orderId: number;
  photoId: number;
  layoutId: string;
  amount: number;
  status: string;
}

export interface OrderFlowResponse {
  uploadResponse: UploadPhotoResponse;
  orderResponse: CreateOrderResponse;
}

const ADMIN_PASSWORD = 'admin123';

class OrderService {
  /**
   * Upload photo and create order in sequence
   * 
   * Step 1: Upload photo to /upload-photo endpoint
   * Step 2: Create order using photoId from upload response
   * 
   * @param photoBlob - The photo file blob to upload
   * @param layoutId - The layout ID (PHOTO_LAYOUTS.id)
   * @param boothId - Optional booth ID (defaults to PHOTOBOOTH_CONFIG.BOOTH_ID)
   * @returns Combined response with upload and order data
   */
  async uploadPhotoAndCreateOrder(
    photoBlob: Blob,
    layoutId: string,
    boothId: string = PHOTOBOOTH_CONFIG.BOOTH_ID,
    gifBlob?: Blob | null
  ): Promise<OrderFlowResponse> {
    try {
      // Step 1: Upload photo
      console.log('Step 1: Uploading photo...', { layoutId, boothId });
      const uploadResponse = await this.uploadPhoto(photoBlob, layoutId, boothId);
      console.log('Upload successful:', uploadResponse);

      // Step 1.5: Upload GIF if available
      const photoId = uploadResponse.photoId;

      if (gifBlob && photoId) {
        try {
          console.log('Step 1.5: Uploading GIF...');
          await this.uploadGif(gifBlob, layoutId, boothId, photoId);
          console.log('GIF uploaded successfully');
        } catch (gifErr) {
          console.error('GIF upload failed (continuing with order):', gifErr);
        }
      }

      // Step 2: Create order using photoId and layoutId from upload response
      const layoutIdFromResponse = uploadResponse.layoutId;

      if (!photoId) {
        throw new Error('Backend did not return photoId');
      }

      console.log('Step 2: Creating order with photoId and layoutId:', { photoId, layoutIdFromResponse });
      const orderResponse = await this.createOrder(photoId, layoutIdFromResponse);
      console.log('Order created successfully:', orderResponse);

      return {
        uploadResponse,
        orderResponse,
      };
    } catch (error) {
      console.error('Error in uploadPhotoAndCreateOrder:', error);
      throw error;
    }
  }

  /**
   * Upload GIF to backend
   */
  private async uploadGif(
    gifBlob: Blob,
    layoutId: string,
    boothId: string,
    photoId: number
  ): Promise<any> {
    const formData = new FormData();
    formData.append('gif', gifBlob, `gif_${Date.now()}.gif`);
    formData.append('templateName', 'null');
    formData.append('boothId', boothId);
    formData.append('photoId', photoId.toString());
    // formData.append('layoutName', layoutId); // Not strictly needed for GIF storage but consistent

    try {
      const response = await axios.post(
        API_ENDPOINTS.UPLOAD_GIF,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Upload GIF error:', error);
      throw error;
    }
  }

  /**
   * Upload photo to backend
   * 
   * @param photoBlob - The photo file blob
   * @param layoutId - The layout ID (PHOTO_LAYOUTS.id)
   * @param boothId - The booth ID
   * @returns Upload response with photoId
   */
  private async uploadPhoto(
    photoBlob: Blob,
    layoutId: string,
    boothId: string
  ): Promise<UploadPhotoResponse> {
    const formData = new FormData();
    formData.append('photo', photoBlob, `photo_${Date.now()}.jpg`); // Backend expects 'photo' field
    formData.append('templateName', 'null'); // As per requirements
    formData.append('boothId', boothId);
    formData.append('layoutName', layoutId); // layoutName = PHOTO_LAYOUTS.id

    try {
      const response = await axios.post<UploadPhotoResponse>(
        API_ENDPOINTS.UPLOAD_PHOTO,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      console.log('Upload response:', response.data);

      // Validate required fields (photoId may be missing, we'll handle it in uploadPhotoAndCreateOrder)
      if (!response.data.fileName || !response.data.fileUrl) {
        console.error('Upload response missing required fields:', response.data);
        throw new Error('Upload response missing required fields (fileName, fileUrl)');
      }

      return response.data;
    } catch (error) {
      console.error('Upload photo error:', error);
      throw new Error(
        `Failed to upload photo: ${axios.isAxiosError(error) ? error.message : 'Unknown error'
        }`
      );
    }
  }

  /**
   * Create order with photoId and layoutId
   * 
   * @param photoId - The photo ID from upload response
   * @param layoutId - The layout ID from upload response
   * @returns Order response
   */
  private async createOrder(photoId: number, layoutId?: number): Promise<CreateOrderResponse> {
    try {
      const response = await axios.post<CreateOrderResponse>(
        `${API_ENDPOINTS.UPLOAD_PHOTO.replace('/upload-photo', '')}/orders`,
        { photoId, layoutId },
        {
          headers: {
            'Content-Type': 'application/json',
            'x-admin-password': ADMIN_PASSWORD,
          },
        }
      );

      if (!response.data.orderId) {
        throw new Error('Order response missing orderId');
      }

      return response.data;
    } catch (error) {
      console.error('Create order error:', error);
      throw new Error(
        `Failed to create order: ${axios.isAxiosError(error) ? error.message : 'Unknown error'
        }`
      );
    }
  }
}

export default new OrderService();
