/**
 * Photo Layout Configurations
 * Defines all available photo booth layouts with precise measurements
 */

import { PhotoLayout } from '../types/layout.types';

// Standard print dimensions in pixels at 300 DPI
const DPI = 300;
const INCH_2 = 2.5 * DPI; // 600px
const INCH_4 = 4 * DPI; // 1200px
const INCH_6 = 6 * DPI; // 1800px

// Common spacing and styling
const BORDER_WIDTH = 20;
const PHOTO_SPACING = 15;
const LOGO_HEIGHT = 150;
const BACKGROUND_COLOR = '#FFFFFF';
const BORDER_COLOR = '#FFFFFF';

/**
 * All available photo layouts
 */
export const PHOTO_LAYOUTS: Record<string, PhotoLayout> = {
  // Layout 1: 2×6" strip with 4 photos + bottom logo
  'strip-2x6-4photos': {
    id: 'strip-2x6-4photos',
    name: 'Classic Strip (4 Photos)',
    displayName: '2×6" Strip - 4 Photos',
    category: 'strip',
    dimension: '2x6',
    orientation: 'portrait',
    canvasWidth: INCH_2,
    canvasHeight: INCH_6,
    dpi: DPI,
    photoCount: 4,
    photoSlots: [
      {
        id: 'photo-1',
        index: 0,
        x: BORDER_WIDTH,
        previewX: BORDER_WIDTH,
        y: BORDER_WIDTH,
        width: INCH_2 - (BORDER_WIDTH * 2),
        previewWidth: INCH_2 - (BORDER_WIDTH * 2),
        height: 400,
      },
      {
        id: 'photo-2',
        index: 1,
        x: BORDER_WIDTH,
        previewX: BORDER_WIDTH,
        y: BORDER_WIDTH + 400 + PHOTO_SPACING,
        width: INCH_2 - (BORDER_WIDTH * 2),
        previewWidth: INCH_2 - (BORDER_WIDTH * 2),
        height: 400,
      },
      {
        id: 'photo-3',
        index: 2,
        x: BORDER_WIDTH,
        previewX: BORDER_WIDTH,
        y: BORDER_WIDTH + (400 + PHOTO_SPACING) * 2,
        width: INCH_2 - (BORDER_WIDTH * 2),
        previewWidth: INCH_2 - (BORDER_WIDTH * 2),
        height: 400,
      },
      {
        id: 'photo-4',
        index: 3,
        x: BORDER_WIDTH,
        previewX: BORDER_WIDTH,
        y: BORDER_WIDTH + (400 + PHOTO_SPACING) * 3,
        width: INCH_2 - (BORDER_WIDTH * 2),
        previewWidth: INCH_2 - (BORDER_WIDTH * 2),
        height: 400,
      },
    ],
    logoSlots: [
      {
        id: 'logo-bottom',
        position: 'bottom',
        x: BORDER_WIDTH,
        previewX: BORDER_WIDTH,
        y: INCH_6 - LOGO_HEIGHT - BORDER_WIDTH,
        width: INCH_2 - (BORDER_WIDTH * 2),
        previewWitdth: INCH_2 - (BORDER_WIDTH * 2),
        height: LOGO_HEIGHT - 20,
      },
    ],
    hasOverlay: false,
    backgroundColor: BACKGROUND_COLOR,
    borderWidth: BORDER_WIDTH,
    borderColor: BORDER_COLOR,
    spacing: PHOTO_SPACING,
    popular: true,
  },

  // Layout 3: 2×6" strip with 3 photos + bottom logo
  'strip-2x6-3photos': {
    id: 'strip-2x6-3photos',
    name: 'Triple Strip',
    displayName: '2×6" Strip - 3 Photos',
    category: 'strip',
    dimension: '2x6',
    orientation: 'portrait',
    canvasWidth: INCH_2 * 1.3,
    canvasHeight: INCH_6,
    dpi: DPI,
    photoCount: 3,
    photoSlots: [
      {
        id: 'photo-1',
        index: 0,
        x: BORDER_WIDTH * 6.69,
        previewX: BORDER_WIDTH,
        y: BORDER_WIDTH,
        width: INCH_2 * 1 - (BORDER_WIDTH * 2),
        previewWidth: INCH_2 * 1.305 - (BORDER_WIDTH * 2),
        height: 520,
      },
      {
        id: 'photo-2',
        index: 1,
        x: BORDER_WIDTH * 6.69,
        previewX: BORDER_WIDTH,
        y: BORDER_WIDTH + 520 + PHOTO_SPACING,
        width: INCH_2 - (BORDER_WIDTH * 2),
        previewWidth: INCH_2 * 1.305 - (BORDER_WIDTH * 2),
        height: 520,
      },
      {
        id: 'photo-3',
        index: 2,
        x: BORDER_WIDTH * 6.69,
        previewX: BORDER_WIDTH,
        y: BORDER_WIDTH + (520 + PHOTO_SPACING) * 2,
        width: INCH_2 - (BORDER_WIDTH * 2),
        previewWidth: INCH_2 * 1.305 - (BORDER_WIDTH * 2),
        height: 520,
      },
    ],
    logoSlots: [
      {
        id: 'logo-bottom',
        position: 'bottom',
        x: BORDER_WIDTH * 6.7,
        previewX: BORDER_WIDTH,
        y: INCH_6 - LOGO_HEIGHT - BORDER_WIDTH,
        width: INCH_2 - (BORDER_WIDTH * 2),
        previewWitdth: INCH_2 * 1.305 - (BORDER_WIDTH * 2),
        height: LOGO_HEIGHT - 20,
      },
    ],
    hasOverlay: false,
    backgroundColor: BACKGROUND_COLOR,
    borderWidth: BORDER_WIDTH,
    borderColor: BORDER_COLOR,
    spacing: PHOTO_SPACING,
  },

  // Layout 6: 4×6" vertical single photo with logo (Made Popular)
  'single-4x6v-logo': {
    id: 'single-4x6v-logo',
    name: 'Portrait with Logo',
    displayName: '4×6" Portrait - Logo',
    category: 'single',
    dimension: '4x6-vertical',
    orientation: 'portrait',
    canvasWidth: INCH_4 * 1.4,
    canvasHeight: INCH_6,
    dpi: DPI,
    photoCount: 1,
    photoSlots: [
      {
        id: 'photo-1',
        index: 0,
        x: BORDER_WIDTH * 13,
        previewX: BORDER_WIDTH,
        y: BORDER_WIDTH,
        width: INCH_4 - (BORDER_WIDTH * 2),
        previewWidth: INCH_2 * 2.24 - (BORDER_WIDTH * 2),
        height: INCH_6 - LOGO_HEIGHT - (BORDER_WIDTH * 2),
      },
    ],
    logoSlots: [
      {
        id: 'logo-bottom',
        position: 'bottom',
        x: BORDER_WIDTH * 13,
        previewX: BORDER_WIDTH,
        y: INCH_6 - LOGO_HEIGHT - BORDER_WIDTH,
        width: INCH_4 - (BORDER_WIDTH * 2),
        previewWitdth: INCH_2 * 2.24 - (BORDER_WIDTH * 2),
        height: LOGO_HEIGHT - 20,
      },
    ],
    hasOverlay: false,
    backgroundColor: BACKGROUND_COLOR,
    borderWidth: BORDER_WIDTH,
    borderColor: BORDER_COLOR,
    spacing: 0,
    popular: true, // Updated to true
  },

  // Layout 7: 4×6" vertical grid with 4 photos (2x2) + logo
  'grid-4x6v-4photos': {
    id: 'grid-4x6v-4photos',
    name: 'Photo Grid',
    displayName: '4×6" Grid - 4 Photos',
    category: 'grid',
    dimension: '4x6-vertical',
    orientation: 'portrait',
    canvasWidth: INCH_4 * 1.385,
    canvasHeight: INCH_6,
    dpi: DPI,
    photoCount: 4,
    photoSlots: [
      {
        id: 'photo-1',
        index: 0,
        x: BORDER_WIDTH * 6.7,
        previewX: BORDER_WIDTH,
        y: BORDER_WIDTH,
        width: (INCH_4 - (BORDER_WIDTH * 2) - PHOTO_SPACING) / 2,
        previewWidth: INCH_2 * 1.12 - (BORDER_WIDTH * 2),
        height: (INCH_6 - LOGO_HEIGHT - (BORDER_WIDTH * 2) - PHOTO_SPACING) / 2,
      },
      {
        id: 'photo-2',
        index: 1,
        x: BORDER_WIDTH * 6.7 + ((INCH_4 - (BORDER_WIDTH * 2) - PHOTO_SPACING) / 2) + PHOTO_SPACING * 16.3,
        previewX: BORDER_WIDTH * 41.7,
        y: BORDER_WIDTH,
        width: (INCH_4 - (BORDER_WIDTH * 2) - PHOTO_SPACING) / 2,
        previewWidth: INCH_2 * 1.12 - (BORDER_WIDTH * 2),
        height: (INCH_6 - LOGO_HEIGHT - (BORDER_WIDTH * 2) - PHOTO_SPACING) / 2,
      },
      {
        id: 'photo-3',
        index: 2,
        x: BORDER_WIDTH * 6.7,
        previewX: BORDER_WIDTH,
        y: BORDER_WIDTH + ((INCH_6 - LOGO_HEIGHT - (BORDER_WIDTH * 2) - PHOTO_SPACING) / 2) + PHOTO_SPACING,
        width: (INCH_4 - (BORDER_WIDTH * 2) - PHOTO_SPACING) / 2,
        previewWidth: INCH_2 * 1.12 - (BORDER_WIDTH * 2),
        height: (INCH_6 - LOGO_HEIGHT - (BORDER_WIDTH * 2) - PHOTO_SPACING) / 2,
      },
      {
        id: 'photo-4',
        index: 3,
        x: BORDER_WIDTH * 6.7 + ((INCH_4 - (BORDER_WIDTH * 2) - PHOTO_SPACING) / 2) + PHOTO_SPACING * 16.3,
        previewX: BORDER_WIDTH * 41.7,
        y: BORDER_WIDTH + ((INCH_6 - LOGO_HEIGHT - (BORDER_WIDTH * 2) - PHOTO_SPACING) / 2) + PHOTO_SPACING,
        width: (INCH_4 - (BORDER_WIDTH * 2) - PHOTO_SPACING) / 2,
        previewWidth: INCH_2 * 1.12 - (BORDER_WIDTH * 2),
        height: (INCH_6 - LOGO_HEIGHT - (BORDER_WIDTH * 2) - PHOTO_SPACING) / 2,
      },
    ],
    logoSlots: [
      {
        id: 'logo-bottom',
        position: 'bottom',
        x: BORDER_WIDTH * 12,
        previewX: BORDER_WIDTH,
        y: INCH_6 - LOGO_HEIGHT - BORDER_WIDTH,
        width: INCH_4 - (BORDER_WIDTH * 2),
        previewWitdth: INCH_2 * 2.205 - (BORDER_WIDTH * 2),
        height: LOGO_HEIGHT - 20,
      },
    ],
    hasOverlay: false,
    backgroundColor: BACKGROUND_COLOR,
    borderWidth: BORDER_WIDTH,
    borderColor: BORDER_COLOR,
    spacing: PHOTO_SPACING,
    popular: true,
  },
};

/**
 * Layout categories for UI organization
 */
export const LAYOUT_CATEGORIES = [
  {
    id: 'popular',
    name: 'Popular',
    description: 'Most used layouts',
    icon: '⭐',
    layoutIds: ['strip-2x6-4photos', 'single-4x6v-logo', 'grid-4x6v-4photos'],
  },
  {
    id: 'strips',
    name: 'Photo Strips',
    description: 'Classic photo booth strips',
    icon: '📸',
    layoutIds: [
      'strip-2x6-4photos',
      'strip-2x6-3photos',
    ],
  },
  {
    id: 'singles',
    name: 'Single Photos',
    description: 'One photo layouts',
    icon: '🖼️',
    layoutIds: ['single-4x6v-logo'],
  },
  {
    id: 'grids',
    name: 'Photo Grids',
    description: 'Multiple photo grids',
    icon: '⚡',
    layoutIds: ['grid-4x6v-4photos'],
  },
];

/**
 * Get layout by ID
 */
export const getLayoutById = (layoutId: string): PhotoLayout | undefined => {
  return PHOTO_LAYOUTS[layoutId];
};

/**
 * Get layouts by category
 */
export const getLayoutsByCategory = (categoryId: string): PhotoLayout[] => {
  const category = LAYOUT_CATEGORIES.find(cat => cat.id === categoryId);
  if (!category) return [];
  
  return category.layoutIds
    .map(id => PHOTO_LAYOUTS[id])
    .filter(Boolean);
};

/**
 * Default countdown configuration
 */
export const DEFAULT_COUNTDOWN_CONFIG = {
  duration: 3,
  showVisual: true,
  showAudio: true,
  autoCapture: true,
  previewDuration: 2,
};

/**
 * Default export options
 */
export const DEFAULT_EXPORT_OPTIONS = {
  format: 'jpeg' as const,
  quality: 0.95,
  includeMetadata: true,
  watermark: false,
};