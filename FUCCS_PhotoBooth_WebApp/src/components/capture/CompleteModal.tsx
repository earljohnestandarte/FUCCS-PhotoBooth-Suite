import React, { useState, useRef, useEffect } from 'react'; // Import useEffect
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { X, Loader, Download } from 'lucide-react';
import PhotoComposer from '../layouts/PhotoComposer';
import Snackbar from '../Snackbar';
import orderService, { OrderFlowResponse } from '../../services/orderService';
import { useSnackbar } from '../../hooks/useSnackbar';
import '../../components/DisplayGallery.css';
import { PhotoLayout, CapturedPhoto } from '../../types/layout.types';
import './CompleteModal.css';

interface CompleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (orderResponse: OrderFlowResponse) => void;
  layout: PhotoLayout;
  layoutId: string;
  photos: CapturedPhoto[];
  overlayPath?: string;
  pricePerStrip?: number;
  gifBlob?: Blob | null;
  layoutTemplate?: string;
}

const CompleteModal: React.FC<CompleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  layout,
  layoutId,
  photos,
  overlayPath,
  pricePerStrip = 25,
  gifBlob,
  layoutTemplate = 'standard'
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // 1. Create a ref for the scrollable content container
  const contentRef = useRef<HTMLDivElement>(null);
  const { messages, removeSnackbar, success: showSuccess, error: showError } = useSnackbar();

  // Price mapping by layout id — these values represent the TOTAL price for the selected layout
  const PRICE_MAP: Record<string, number> = {
    'strip-2x6-4photos': 25,
    'strip-2x6-3photos': 20,
    'single-4x6v-logo': 15,
    'grid-4x6v-4photos': 30,
  };

  // Use the mapped total price when available; otherwise fall back to the prop (interpreted as total)
  const totalPrice = PRICE_MAP[layout.id] ?? pricePerStrip;
  const dateString = new Date().toLocaleString();

  const navigate = useNavigate();

  // 2. Add a useEffect hook to scroll down when the modal is open
  useEffect(() => {
    if (isOpen && contentRef.current) {
      // Use requestAnimationFrame to ensure the DOM is fully painted before scrolling
      requestAnimationFrame(() => {
        const contentElement = contentRef.current;
        if (contentElement) {
          contentElement.scrollTop = contentElement.scrollHeight;
        }
      });
    }
  }, [isOpen]); // Re-run effect whenever 'isOpen' changes

  const handleConfirmAndPay = async () => {
    setIsProcessing(true);
    setError(null);

    try {
      // Get the composed canvas from PhotoComposer and convert to blob
      const canvas = canvasRef.current;
      if (!canvas) {
        throw new Error('Canvas not found - composition failed');
      }

      // Convert canvas to blob
      const canvasBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Failed to convert canvas to blob'));
            }
          },
          'image/jpeg',
          0.95
        );
      });

      console.log('Canvas blob created, size:', canvasBlob.size, 'bytes');

      // Call the two-step API flow with the composed canvas
      const orderResponse = await orderService.uploadPhotoAndCreateOrder(
        canvasBlob,
        layoutId,
        undefined, // Use default boothId
        gifBlob
      );

      console.log('Order flow completed:', orderResponse);
      showSuccess(`Order #${orderResponse.orderResponse.orderId} created successfully!`, 5000);

      setTimeout(() => {
        onConfirm(orderResponse);
        onClose();

        setTimeout(() => {
          navigate('/capture');
        }, 1000);

      }, 1500);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      console.error('Order flow error:', errorMessage);
      setError(errorMessage);
      showError(errorMessage, 6000);
      setIsProcessing(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="complete-dialog-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          >
            <motion.div
              className="photo-dialog"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 20, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="dialog-header">
                <h2 className="dialog-title">Confirm Order & Payment</h2>
                <button className="dialog-close-btn" onClick={onClose} title="Close" disabled={isProcessing}>
                  <X size={20} />
                </button>
              </div>

              {/* 3. Attach the ref to the scrollable content container */}
              <div className="photo-dialog-content" ref={contentRef}>
                <div>
                  <div className="photo-dialog-image">
                    <PhotoComposer 
                      ref={canvasRef}
                      layout={layout}
                      photos={photos}
                      overlayPath={overlayPath}
                      layoutTemplate={layoutTemplate}
                    />
                  </div>
                </div>

                <div className="photo-info-section">
                  <div className="info-row">
                    <span className="info-label">Layout:</span>
                    <span className="info-value">{layout.displayName}</span>
                  </div>

                  <div className="info-row">
                    <span className="info-label">Strips:</span>
                    <span className="info-value">{photos.length}</span>
                  </div>

                  <div className="info-row">
                    <span className="info-label">Price:</span>
                    <span className="info-value">{totalPrice.toLocaleString()} PHP</span>
                  </div>

                  <div className="info-row">
                    <span className="info-label">Date:</span>
                    <span className="info-value">{dateString}</span>
                  </div>

                  <div className="info-row-message">
                    <span className="info-value">Please go to the booth lobby to claim and pay for the photo strips.</span>
                  </div>

                  {gifBlob && (
                    <div className="gif-preview-section" style={{ marginTop: '1rem', textAlign: 'center' }}>
                      <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: '#ccc' }}>Your GIF:</p>
                      <img
                        src={URL.createObjectURL(gifBlob)}
                        alt="GIF Preview"
                        style={{ maxWidth: '100%', maxHeight: '150px', borderRadius: '8px', border: '1px solid #444' }}
                      />
                      <div style={{ marginTop: '0.5rem' }}>
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="error-message">
                      <span>{error}</span>
                    </div>
                  )}
                </div>
              </div>
              {/* Note: The closing dialog-footer is outside the scrollable content, which is correct */}
              <div className="dialog-footer">
                <button
                  className="dialog-btn dialog-btn-cancel"
                  onClick={onClose}
                  disabled={isProcessing}
                >
                  Cancel
                </button>
                <button
                  className="dialog-btn dialog-btn-primary"
                  onClick={handleConfirmAndPay}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader size={16} className="spinner" />
                      Processing...
                    </>
                  ) : (
                    'Confirm & Pay'
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <Snackbar messages={messages} onClose={removeSnackbar} />
    </>
  );
};

export default CompleteModal;