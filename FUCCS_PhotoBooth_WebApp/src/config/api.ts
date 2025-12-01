// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:8080';

export const API_ENDPOINTS = {
    SOCKET_URL: API_BASE_URL,
    UPLOAD_PHOTO: `${API_BASE_URL}/upload-photo`,
    UPLOAD_GIF: `${API_BASE_URL}/upload-gif`,
    GET_PHOTOS: `${API_BASE_URL}/photos`,
    GET_PHOTOS_BY_TEMPLATE: (templateName: string) =>
        `${API_BASE_URL}/photos/template/${templateName}`,
    STATIC_FILES: (path: string) => `${API_BASE_URL}/uploads/${path}`,
};

export const PHOTOBOOTH_CONFIG = {
    EVENT_NAME: 'Kasadyaan2025', // Default template name
    BOOTH_ID: 'booth1',
    REFRESH_INTERVAL: 100000, // 100 seconds for gallery refresh
    MAX_PHOTOS_DISPLAY: 100, // Maximum photos to show in gallery
};

// Available templates for photo upload and display
export const PHOTO_TEMPLATES = [
    { id: 'Kasadyaan2025', name: 'Kasadyaan 2025', description: 'Festival Event 2025' },
    { id: 'FUCCS', name: 'FUCCS', description: 'FU College of Computer Studies' },
    { id: 'D5', name: 'D5', description: 'D5 Event Template' },
    { id: 'FUture76', name: 'FUture 76', description: 'Foundation University 76th' },
];
