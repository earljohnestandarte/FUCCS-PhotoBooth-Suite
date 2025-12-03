import React, { useRef, useEffect, useCallback, forwardRef } from 'react';
import { PhotoLayout, CapturedPhoto, ExportOptions } from '../../types/layout.types';
import kasadyaanIconPath from '../../assets/images/ui/kasadyaan-icon.svg';

interface PhotoComposerProps {
  layout: PhotoLayout;
  photos: CapturedPhoto[];
  overlayPath?: string;
  onExport?: (dataUrl: string) => void;
  exportOptions?: ExportOptions;
  layoutTemplate?: string;
}

const PhotoComposer = forwardRef<HTMLCanvasElement, PhotoComposerProps>(({
  layout,
  photos,
  overlayPath,
  onExport,
  exportOptions = {
    format: 'jpeg',
    quality: 0.95,
    includeMetadata: true,
    watermark: false,
  },
  layoutTemplate = 'standard',
}, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hiddenCanvasRef = useRef<HTMLCanvasElement>(null);

  // Load image from data URL
  const loadImage = (dataUrl: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = dataUrl;
    });
  };

  // Load SVG as image
  const loadSVG = (svgPath: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = svgPath;
    });
  };

  // Draw rounded rectangle
  const drawRoundedRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number = 0
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  };

  // Compose photos into layout
  const composeLayout = useCallback(async () => {
    const canvas = canvasRef.current;
    const hiddenCanvas = hiddenCanvasRef.current;

    if (!canvas || !hiddenCanvas) return;

    const ctx = canvas.getContext('2d');
    const hiddenCtx = hiddenCanvas.getContext('2d');

    if (!ctx || !hiddenCtx) return;

    // Set canvas dimensions
    canvas.width = layout.canvasWidth;
    canvas.height = layout.canvasHeight;
    hiddenCanvas.width = layout.canvasWidth;
    hiddenCanvas.height = layout.canvasHeight;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hiddenCtx.clearRect(0, 0, hiddenCanvas.width, hiddenCanvas.height);

    // Draw background based on template
    let bgColor = layout.backgroundColor;
    if (layoutTemplate === 'colored') {
      bgColor = '#E8F4F8';
    }
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw border if specified
    if (layout.borderWidth > 0) {
      ctx.strokeStyle = layout.borderColor;
      ctx.lineWidth = layout.borderWidth;
      ctx.strokeRect(
        layout.borderWidth / 2,
        layout.borderWidth / 2,
        canvas.width - layout.borderWidth,
        canvas.height - layout.borderWidth
      );
    }

    // Helper function to draw placeholder slots
    const drawSlotPlaceholder = (
      ctx: CanvasRenderingContext2D,
      slot: typeof layout.photoSlots[0],
      bgOpacity: number,
      textOpacity: number
    ) => {
      ctx.fillStyle = `rgba(167, 139, 250, ${bgOpacity})`;
      ctx.fillRect(slot.previewX, slot.y, slot.previewWidth, slot.height);

      ctx.fillStyle = `rgba(167, 139, 250, ${textOpacity})`;
      ctx.font = `bold ${Math.min(slot.previewWidth, slot.height) / 4}px Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        `${slot.index + 1}`,
        slot.previewX + slot.previewWidth / 2,
        slot.y + slot.height / 2
      );
    };

    // Draw photos
    for (const slot of layout.photoSlots) {
      const photo = photos.find(p => p.slotIndex === slot.index);

      if (photo) {
        try {
          const img = await loadImage(photo.dataUrl);

          // Save context state
          ctx.save();

          // Create clipping path for rounded corners
          if (slot.borderRadius && slot.borderRadius > 0) {
            drawRoundedRect(ctx, slot.x, slot.y, slot.width, slot.height, slot.borderRadius);
            ctx.clip();
          }

          // Calculate aspect ratios
          const imgAspect = img.width / img.height;
          const slotAspect = slot.width / slot.height;

          let drawWidth = slot.width;
          let drawHeight = slot.height;
          let drawX = slot.x;
          let drawY = slot.y;

          // Cover mode - image fills slot completely
          if (imgAspect > slotAspect) {
            // Image is wider - fit height and crop width
            drawWidth = slot.height * imgAspect;
            drawX = slot.x - (drawWidth - slot.width) / 2;
          } else {
            // Image is taller - fit width and crop height
            drawHeight = slot.width / imgAspect;
            drawY = slot.y - (drawHeight - slot.height) / 2;
          }

          // Apply rotation if specified
          if (slot.rotation) {
            ctx.translate(slot.x + slot.width / 2, slot.y + slot.height / 2);
            ctx.rotate((slot.rotation * Math.PI) / 180);
            ctx.translate(-(slot.x + slot.width / 2), -(slot.y + slot.height / 2));
          }

          // Draw the image
          ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);

          // Restore context state
          ctx.restore();
        } catch (error) {
          console.error(`Error loading photo ${slot.index}:`, error);

          // Draw placeholder with higher opacity for missing photo
          drawSlotPlaceholder(ctx, slot, 0.2, 0.5);
        }
      } else {
        // Draw empty slot placeholder with lower opacity
        drawSlotPlaceholder(ctx, slot, 0.1, 0.3);
      }
    }

    // Draw logo slots
    for (const logoSlot of layout.logoSlots) {
      try {
        // Load Kasadyaan logo - use colored version if template is 'colored'
        const logoPath = layoutTemplate === 'colored'
          ? '/src/assets/images/ui/kasadyaan-2025-colored.png'
          : kasadyaanIconPath;
        const logo = await loadSVG(logoPath);
 
        // Calculate logo dimensions maintaining aspect ratio
        const logoAspect = logo.width / logo.height;
        const slotAspect = logoSlot.width / logoSlot.height;

        let logoWidth = logoSlot.width;
        let logoHeight = logoSlot.height;
        let logoX = logoSlot.x;
        let logoY = logoSlot.y;

        if (logoAspect > slotAspect) {
          // Logo is wider - fit width
          logoHeight = logoWidth / logoAspect;
          logoY = logoSlot.y + (logoSlot.height - logoHeight) / 2;
        } else {
          // Logo is taller - fit height
          logoWidth = logoHeight * logoAspect;
          logoX = logoSlot.x + (logoSlot.width - logoWidth) / 2;
        }

        const manualOffsetY = 30;
        logoY += manualOffsetY;

        // Apply opacity if specified
        if (logoSlot.opacity !== undefined) {
          ctx.globalAlpha = logoSlot.opacity;
        }

        // Draw logo
        ctx.drawImage(logo, logoX, logoY, logoWidth, logoHeight);

        // Reset opacity
        ctx.globalAlpha = 1;
      } catch (error) {
        console.error('Error loading logo:', error);

        // Draw placeholder text
        ctx.fillStyle = 'rgba(167, 139, 250, 0.3)';
        ctx.font = 'bold 24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
          'KASADYAAN 2025',
          logoSlot.x + logoSlot.width / 2,
          logoSlot.y + logoSlot.height / 2
        );
      }
    }

    // Draw overlay if specified
    if (layout.hasOverlay && overlayPath) {
      try {
        const overlay = await loadSVG(overlayPath);
        ctx.drawImage(overlay, 0, 0, canvas.width, canvas.height);
      } catch (error) {
        console.error('Error loading overlay:', error);
      }
    }

    // Add watermark if specified
    if (exportOptions.watermark) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.font = '12px Arial';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillText(
        'FUCCS Photobooth - Kasadyaan 2025',
        canvas.width - 10,
        canvas.height - 10
      );
    }

    // Export if callback provided
    if (onExport) {
      const dataUrl = canvas.toDataURL(
        `image/${exportOptions.format}`,
        exportOptions.quality
      );
      onExport(dataUrl);
    }
  }, [layout, photos, overlayPath, onExport, exportOptions, layoutTemplate]);

  // Compose on mount and when dependencies change
  useEffect(() => {
    const compose = async () => {
      await composeLayout();
    };
    compose();
  }, [composeLayout]);

  // Get display dimensions (scaled for preview)
  const getDisplayDimensions = () => {
    const maxWidth = 600;
    const maxHeight = 800;

    const scale = Math.min(
      maxWidth / layout.canvasWidth,
      maxHeight / layout.canvasHeight,
      1
    );

    return {
      width: layout.canvasWidth * scale,
      height: layout.canvasHeight * scale,
    };
  };

  // Sync the external ref with our internal canvasRef
  useEffect(() => {
    if (ref && 'current' in ref) {
      ref.current = canvasRef.current;
    }
  }, [ref]);

  const displayDimensions = getDisplayDimensions();

  return (
    <div className="photo-composer">
      <canvas
        ref={canvasRef}
        style={{
          height: displayDimensions.height * 0.7,
          maxWidth: '100%',
          borderRadius: '8px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
        }}
      />
      <canvas
        ref={hiddenCanvasRef}
        style={{ display: 'none' }}
      />
    </div>
  );
});

PhotoComposer.displayName = 'PhotoComposer';

export default PhotoComposer;
