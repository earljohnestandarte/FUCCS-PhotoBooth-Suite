/**
 * Layout Types and Interfaces
 * Defines the structure for photo booth layouts and capture configurations
 */

export type LayoutDimension = '2x6' | '4x6-vertical' | '4x6-horizontal';
export type LayoutOrientation = 'portrait' | 'landscape';
export type LogoPosition = 'top' | 'bottom' | 'both' | 'none';

/**
 * Represents a single photo slot in a layout
 */
export interface PhotoSlot {
  id: string;
  index: number;
  x: number;
  previewX: number
  y: number;
  width: number;
  previewWidth: number
  height: number;
  borderRadius?: number;
  rotation?: number;
}

/**
 * Represents a logo placement in a layout
 */
export interface LogoSlot {
  id: string;
  position: LogoPosition;
  x: number;
  previewX: number;
  y: number;
  width: number;
  previewWitdth: number;
  height: number;
  opacity?: number;
}

/**
 * Layout configuration interface
 */
export interface PhotoLayout {
  id: string;
  name: string;
  displayName: string;
  category: 'strip' | 'single' | 'grid' | 'collage';
  dimension: LayoutDimension;
  orientation: LayoutOrientation;
  canvasWidth: number;
  canvasHeight: number;
  dpi: number;
  photoCount: number;
  photoSlots: PhotoSlot[];
  logoSlots: LogoSlot[];
  hasOverlay: boolean;
  overlayPath?: string;
  backgroundColor: string;
  borderWidth: number;
  borderColor: string;
  spacing: number;
  thumbnailPath?: string;
  popular?: boolean;
}

/**
 * Captured photo data
 */
export interface CapturedPhoto {
  id: string;
  dataUrl: string;
  timestamp: number;
  slotIndex: number;
  retakeCount: number;
}

/**
 * Multi-photo capture session
 */
export interface CaptureSession {
  id: string;
  layoutId: string;
  photos: CapturedPhoto[];
  currentPhotoIndex: number;
  totalPhotos: number;
  startTime: number;
  endTime?: number;
  status: 'idle' | 'capturing' | 'countdown' | 'preview' | 'processing' | 'complete' | 'error';
  errorMessage?: string;
}

/**
 * Countdown configuration
 */
export interface CountdownConfig {
  duration: number;
  showVisual: boolean;
  showAudio: boolean;
  autoCapture: boolean;
  previewDuration: number;
}

/**
 * Export options for final composition
 */
export interface ExportOptions {
  format: 'jpeg' | 'png' | 'webp';
  quality: number;
  includeMetadata: boolean;
  watermark?: boolean;
  filename?: string;
}

/**
 * Layout category metadata
 */
export interface LayoutCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  layouts: string[]; // Layout IDs
}
