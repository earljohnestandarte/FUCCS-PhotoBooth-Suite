import axios from 'axios';
import { API_ENDPOINTS, PHOTOBOOTH_CONFIG } from '../config/api';

export interface Photo {
  id: number;
  template_name: string;
  booth_id: string;
  file_name: string;
  created_at: string;
  file_url: string;
  upload_url: string;
}

export interface PhotosResponse {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  data: Photo[];
}

class PhotoService {
  async uploadPhoto(photoBlob: Blob, templateName?: string, boothId?: string): Promise<{ message: string; fileName: string; fileUrl: string }> {
    const formData = new FormData();
    formData.append('photo', photoBlob, `photo_${Date.now()}.jpg`);
    formData.append('templateName', templateName || PHOTOBOOTH_CONFIG.EVENT_NAME);
    formData.append('boothId', boothId || PHOTOBOOTH_CONFIG.BOOTH_ID);

    try {
      const response = await axios.post(API_ENDPOINTS.UPLOAD_PHOTO, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Upload error:', error);
      throw error;
    }
  }

  async uploadGif(gifBlob: Blob, templateName?: string, boothId?: string): Promise<{ message: string; fileName: string; fileUrl: string }> {
    const formData = new FormData();
    formData.append('gif', gifBlob, `gif_${Date.now()}.gif`);
    formData.append('templateName', templateName || PHOTOBOOTH_CONFIG.EVENT_NAME);
    formData.append('boothId', boothId || PHOTOBOOTH_CONFIG.BOOTH_ID);

    try {
      const response = await axios.post(API_ENDPOINTS.UPLOAD_GIF, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      console.error('GIF Upload error:', error);
      throw error;
    }
  }

  async getPhotos(page: number = 1, limit: number = 20): Promise<PhotosResponse> {
    try {
      const response = await axios.get(API_ENDPOINTS.GET_PHOTOS, {
        params: { page, limit },
      });
      return response.data;
    } catch (error) {
      console.error('Fetch photos error:', error);
      throw error;
    }
  }

  async getPhotosByTemplate(
    templateName: string,
    page: number = 1,
    limit: number = 20
  ): Promise<PhotosResponse> {
    try {
      const response = await axios.get(
        API_ENDPOINTS.GET_PHOTOS_BY_TEMPLATE(templateName),
        {
          params: { page, limit },
        }
      );
      return response.data;
    } catch (error) {
      console.error('Fetch template photos error:', error);
      throw error;
    }
  }

  getPhotoUrl(fileName: string): string {
    // Handle both old format (with path) and new format (just filename)
    const cleanFileName = fileName.replace(/^\/uploads\/.*\//, '').replace(/^\/uploads\//, '');
    return API_ENDPOINTS.STATIC_FILES(cleanFileName);
  }

  async deletePhoto(photoId: number, password: string): Promise<{ message: string }> {
    try {
      const response = await axios.delete(
        `${API_ENDPOINTS.GET_PHOTOS}/${photoId}`,
        {
          data: { password }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Delete photo error:', error);
      throw error;
    }
  }
}

export default new PhotoService();
