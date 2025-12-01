import React, { useRef, useState, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Webcam from 'react-webcam';
import { Camera, RotateCcw, Upload, Download, Smartphone, Monitor, LayoutGrid, Image as ImageIcon, ChevronDown, Settings, Maximize2, Minimize2, ChevronLeft } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import photoService from '../services/photoService';
import { PHOTOBOOTH_CONFIG, PHOTO_TEMPLATES } from '../config/api';
import KasadyaanAnimated from '../assets/images/ui/kasadyaan-2025-animated.svg?react';
import FUCCSLogo from '../assets/images/ui/fuccs.svg?react';
import D5Logo from '../assets/images/ui/D5.svg?react';
import FUture76Animated from '../assets/images/ui/fu@76-animated.svg?react';
import LayoutSelector from './layouts/LayoutSelector';
import MultiPhotoCapture from './capture/MultiPhotoCapture';
import PhotoComposer from './layouts/PhotoComposer';
import { PhotoLayout, CapturedPhoto } from '../types/layout.types';
import { DEFAULT_COUNTDOWN_CONFIG, DEFAULT_EXPORT_OPTIONS } from '../config/layouts.config';
import CountdownTimer from './capture/CountdownTimer';
import DownloadModal from './DownloadModal';
import Snackbar from './Snackbar';
import { useSnackbar } from '../hooks/useSnackbar';
import './CaptureStation.css';

// Helper: Move outside to prevent recreation
const dataURLtoBlob = (dataURL: string): Blob => {
  const arr = dataURL.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
};

interface CaptureStationProps {
  onPhotoUploaded?: () => void;
}

const CaptureStation: React.FC<CaptureStationProps> = ({ onPhotoUploaded }) => {
  const webcamRef = useRef<Webcam>(null);
  const location = useLocation();
  
  // Determine initial mode based on route
  const getInitialMode = (): 'classic' | 'layout' => {
    return location.pathname.includes('/photostrips') ? 'layout' : 'classic';
  };

  const navigate = useNavigate()
  
  // --- State ---
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string>('');
  const [selectedOverlay, setSelectedOverlay] = useState<string>('none');
  
  // Camera State 
  const [cameraReady, setCameraReady] = useState(false);
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('landscape');
  
  // Template & Mode
  const [uploadTemplate, setUploadTemplate] = useState(PHOTO_TEMPLATES[0].id);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [isCaptureFullscreen, setIsCaptureFullscreen] = useState(false);
  
  // New states for layout mode
  const [captureMode, setCaptureMode] = useState<'classic' | 'layout'>(getInitialMode());
  
  // Layout Mode State
  const [selectedLayout, setSelectedLayout] = useState<PhotoLayout | null>(null);
  const [selectedLayoutTemplate, setSelectedLayoutTemplate] = useState<string>('standard');
  const [capturedPhotos, setCapturedPhotos] = useState<CapturedPhoto[]>([]);
  const [composedImage, setComposedImage] = useState<string | null>(null);
  const [isCountdownActive, setIsCountdownActive] = useState(false);
  
  // Download Modal State
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string>('');
  // Template selection modal for choosing upload gallery
  const [showTemplateModal, setShowTemplateModal] = useState(false);

  // Snackbar
  const { messages, success, error, removeSnackbar } = useSnackbar();

  // Simplified boolean for orientation
  const isPortraitMode = orientation === 'portrait';
  
  // Dynamic video constraints based on manual selection
  const videoConstraints = {
    width: isPortraitMode ? 720 : 1280,
    height: isPortraitMode ? 1280 : 720,
    facingMode: 'user',
    aspectRatio: isPortraitMode ? 9/16 : 16/9,
  };

  // Inactivity detection: return to `/capture` after idle period
  const inactivityTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const INACTIVITY_TIME = 1 * 60 * 1000; // 5 minutes

  useEffect(() => {
    const resetTimer = () => {
      if (inactivityTimeout.current) clearTimeout(inactivityTimeout.current);
      inactivityTimeout.current = setTimeout(() => {
        navigate('/capture');
      }, INACTIVITY_TIME);
    };

    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll', 'click'];
    events.forEach(e => window.addEventListener(e, resetTimer));
    resetTimer();

    return () => {
      events.forEach(e => window.removeEventListener(e, resetTimer));
      if (inactivityTimeout.current) clearTimeout(inactivityTimeout.current);
    };
  }, [navigate]);

  const overlays = [
    { id: 'none', name: 'No Frame', image: null },
    { id: 'default', name: 'Default Frame', image: '/overlays/default.svg' },
    { id: 'simple', name: 'Simple Frame', image: '/overlays/simple.svg' },
  ];

  // --- Effects ---

  useEffect(() => {
    document.title = 'Capture Station - FUCCS Photobooth | Kasadyaan Festival 2025';
    // This timeout is sometimes necessary to allow the constraints to settle
    setTimeout(() => setCameraReady(true), 100); 
  }, []);

  // --- Handlers ---

  const handleOrientationToggle = (mode: 'portrait' | 'landscape') => {
    if (orientation === mode) return; // No change needed
    
    setOrientation(mode);
    // Briefly reset camera to force constraint update
    setCameraReady(false);
    setTimeout(() => setCameraReady(true), 100);
  };

  /**
   * Captures the image from the webcam. Called by handleCountdownComplete.
   */
  const executeCapture = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();
    if (imageSrc) {
      setCapturedImage(imageSrc);
      setUploadMessage('');
    }
  }, [webcamRef]);

  /**
   * Starts the countdown timer.
   */
  const startCaptureCountdown = useCallback(() => {
    // Only start if not already counting down and no image is captured
    if (capturedImage || isCountdownActive) return; 
    setIsCountdownActive(true);
  }, [capturedImage, isCountdownActive]);

  /**
   * Called when the CountdownTimer completes.
   */
  const handleCountdownComplete = useCallback(() => {
    setIsCountdownActive(false);
    executeCapture(); // Take the photo immediately after countdown
  }, [executeCapture]);


  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Prevent space bar from scrolling when used for capture
      if (event.code !== 'Space' || capturedImage) return; 
      const target = event.target as HTMLElement;
      // Skip if focus is on an input element
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      event.preventDefault();
      startCaptureCountdown(); // Start the countdown
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [capturedImage, startCaptureCountdown]);

  const retake = () => {
    setCapturedImage(null);
    setUploadMessage('');
    setComposedImage(null);
  };

  const handleLayoutSelect = (layout: PhotoLayout, template: string = 'standard') => {
    setSelectedLayout(layout);
    setSelectedLayoutTemplate(template);
    setCapturedPhotos([]);
    setComposedImage(null);
  };

  const cancelLayoutCapture = () => {
    setSelectedLayout(null);
    setCapturedPhotos([]);
    setComposedImage(null);
    setCapturedImage(null);
  };

  const handleDownload = async () => {
    const src = composedImage || capturedImage;
    if (!src) return;

    // For classic mode with overlay, composite the image with overlay
    if (captureMode === 'classic' && selectedOverlay !== 'none' && !composedImage) {
      const composited = await compositeImageWithOverlay(src);
      setDownloadUrl(composited);
    } else {
      setDownloadUrl(src);
    }
    
    setShowDownloadModal(true);
  };

  // Composite a photo with an overlay
  const compositeImageWithOverlay = async (photoDataUrl: string): Promise<string> => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(photoDataUrl);
        return;
      }

      // Set canvas size based on orientation
      const width = isPortraitMode ? 720 : 1280;
      const height = isPortraitMode ? 1280 : 720;
      canvas.width = width;
      canvas.height = height;

      // Load and draw the photo
      const photoImg = new Image();
      photoImg.onload = () => {
        ctx.drawImage(photoImg, 0, 0, width, height);

        // Load and draw the overlay
        const overlayPath = overlays.find(o => o.id === selectedOverlay)?.image;
        if (overlayPath) {
          const overlayImg = new Image();
          overlayImg.onload = () => {
            ctx.drawImage(overlayImg, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg'));
          };
          overlayImg.onerror = () => resolve(photoDataUrl);
          overlayImg.src = overlayPath;
        } else {
          resolve(canvas.toDataURL('image/jpeg'));
        }
      };
      photoImg.onerror = () => resolve(photoDataUrl);
      photoImg.src = photoDataUrl;
    });
  };

  const handleUpload = async () => {
    const src = composedImage || capturedImage;
    if (!src) return;

    setIsUploading(true);
    setUploadMessage('');

    // This function is now used directly to perform upload after template selection.
  };

  // Perform the actual upload to the chosen template/gallery
  const performUpload = async (templateId?: string) => {
    const src = composedImage || capturedImage;
    if (!src) return;

    setIsUploading(true);
    setUploadMessage('');

    try {
      const blob = dataURLtoBlob(src);
      await photoService.uploadPhoto(blob, templateId || uploadTemplate, PHOTOBOOTH_CONFIG.BOOTH_ID);

      // Notify success via snackbar and local upload message
      success('Photo uploaded successfully!');
      setUploadMessage('Photo uploaded successfully!');
      if (onPhotoUploaded) onPhotoUploaded();

      setTimeout(() => {
        setUploadMessage('');
        if (captureMode === 'layout') cancelLayoutCapture();
        else retake();
        setShowTemplateModal(false);
      }, 1200);
    } catch (err) {
      setUploadMessage('Upload failed. Please try again.');
      console.error('Upload error:', err);
      // Show snackbar error
      error('Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  // Open the gallery/template chooser modal instead of uploading directly
  const openTemplateModal = () => {
    setSelectedTemplateChoice(uploadTemplate);
    setShowTemplateModal(true);
  };

  // Selected template inside the modal (choice before confirm)
  const [selectedTemplateChoice, setSelectedTemplateChoice] = useState<string | null>(null);

  // --- Render Helpers ---

  const renderLayoutMode = () => {
    if (!selectedLayout) {
      return <LayoutSelector onSelectLayout={handleLayoutSelect} currentLayoutId={undefined} />;
    }

    if (!composedImage) {
      return (
        <MultiPhotoCapture
          layout={selectedLayout}
          onComplete={(photos) => setCapturedPhotos(photos)}
          onCancel={cancelLayoutCapture}
          countdownConfig={DEFAULT_COUNTDOWN_CONFIG}
          boothId={PHOTOBOOTH_CONFIG.BOOTH_ID}
          templateName={PHOTOBOOTH_CONFIG.EVENT_NAME}
          layoutTemplate={selectedLayoutTemplate}
        />
      );
    }

    // Layout Preview
    return (
      <div className="composed-preview">
        {/*
          NOTE: Removed conditional rendering of PhotoComposer. 
          It should always render to compose the image when photos are available.
          The previous logic for rendering `PhotoComposer` and setting `composedImage` was incomplete
          as it was placed only in the layout preview. We rely on MultiPhotoCapture 
          or explicit calls to PhotoComposer for composing. For simplicity here, 
          we assume composedImage holds the final dataURL for preview. 
        */}
        <div className={`preview-wrapper ${orientation}`}>
          <img src={composedImage || capturedImage || ''} alt="composed" className="preview-image" />
        </div>

        <div className="composed-actions">
          <button onClick={cancelLayoutCapture} className="action-btn retake-btn">
            <RotateCcw size={20} /> Start Over
          </button>
          <button onClick={openTemplateModal} className="action-btn upload-btn" disabled={isUploading}>
            <Upload size={20} /> Upload to Gallery
          </button>
        </div>
      </div>
    );
  };

  const renderClassicMode = () => {
    if (capturedImage) {
      // Classic Preview
      return (
        <div className="preview-view">
          <div className={`preview-wrapper ${orientation}`}>
            <img src={capturedImage} alt="captured" className="preview-image" />
            {selectedOverlay !== 'none' && (
              <img 
                src={overlays.find(o => o.id === selectedOverlay)?.image || ''} 
                alt="overlay" 
                className="preview-overlay" 
              />
            )}
          </div>

          <AnimatePresence>
            {uploadMessage && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`upload-message ${uploadMessage.includes('successfully') ? 'success' : 'error'}`}
              >
                {uploadMessage}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="action-buttons">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={retake}
              className="action-btn retake-btn"
              disabled={isUploading}
            >
              <RotateCcw size={20} />
              <span>Retake</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={openTemplateModal}
              className="action-btn upload-btn"
              disabled={isUploading}
            >
              <Upload size={20} />
              <span>{isUploading ? 'Uploading...' : 'Upload to Gallery'}</span>
            </motion.button>
          </div>
        </div>
      );
    }

    // Classic Camera View
    return (
      <div className='capture-container'>
        <button
          className="layout-selector-back-btn"
          onClick={() => navigate('/capture')}
          title="Back to modes"
        >
          <ChevronLeft size={20} />
          <span>Back</span>
        </button>
        <div className="camera-view">
          <div className="camera-and-layout-wrapper">
            <div className={`camera-wrapper ${orientation}`}>
              {/* COUNTDOWN TIMER rendered via portal to avoid z-index stacking context issues on iPad */}
              {isCountdownActive && createPortal(
                <AnimatePresence>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    style={{ position: 'fixed', inset: 0, zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0, 0, 0, 0.7)' }}
                  >
                    <CountdownTimer
                      duration={5}
                      onComplete={handleCountdownComplete}
                      onCancel={() => setIsCountdownActive(false)}
                      isActive={isCountdownActive}
                      showText="Get Ready!"
                    />
                  </motion.div>
                </AnimatePresence>,
                document.body
              )}

              {cameraReady && (
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  videoConstraints={videoConstraints}
                  className="webcam-feed"
                  onUserMedia={() => console.log('Camera ready')}
                  onUserMediaError={(error) => console.error('Camera error:', error)}
                />
              )}
              {selectedOverlay !== 'none' && (
                <img 
                  src={overlays.find(o => o.id === selectedOverlay)?.image || ''} 
                  alt="overlay" 
                  className="camera-overlay" 
                />
              )}
            </div>
          
          </div>
          
          <div className="camera-action-controls">
            <div className="overlay-selector">
              <h3>Choose Frame:</h3>
              <div className="overlay-options">
                {overlays.map(overlay => (
                  <button
                    key={overlay.id}
                    className={`overlay-btn ${selectedOverlay === overlay.id ? 'active' : ''}`}
                    onClick={() => setSelectedOverlay(overlay.id)}
                  >
                    {overlay.name}
                  </button>
                ))}
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              // FIXED: Call startCaptureCountdown instead of capture
              onClick={startCaptureCountdown} 
              className="capture-btn"
            >
              <Camera size={32} />
              <span>CAPTURE</span>
            </motion.button>
            
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="capture-station">
      <header className="capture-header">
        <div className="header-container">
          {/* Left Section: Logo */}
          <div className="header-left">
            <Link to="/" className="logo-button" aria-label="Go to home">
              <KasadyaanAnimated className="capture-logo" />
            </Link>
          </div>
          
          <div className='header-center'></div>
          
          {/* Right Section: Icon Controls */}
          <div className="header-right">
            <div className="icon-group">
              <button
                className={`toggle-btn ${captureMode === 'classic' ? 'active' : ''}`}
                onClick={() => {
                  setCaptureMode('classic');
                  cancelLayoutCapture();
                }}
                title="Classic Mode"
                aria-label="Switch to classic mode"
              >
                <ImageIcon size={18} />
              </button>
              <button
                className={`toggle-btn ${captureMode === 'layout' ? 'active' : ''}`}
                onClick={() => {
                  setCaptureMode('layout');
                  setCapturedImage(null);
                }}
                title="Layout Mode"
                aria-label="Switch to layout mode"
              >
                <LayoutGrid size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {captureMode === 'layout' ? renderLayoutMode() : renderClassicMode()}

      {/* Template chooser modal — select which gallery/template to upload to */}
      <AnimatePresence>
        {showTemplateModal && (
          <motion.div
            className="template-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowTemplateModal(false)}
            style={{ zIndex: 9999 }}
          >
            <motion.div
              className="template-modal"
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              style={{ zIndex: 10000 }}
            >
              <div className="template-modal-header">
                <h3>Choose Gallery</h3>
                <button className="modal-close" onClick={() => setShowTemplateModal(false)} title="Close">×</button>
              </div>

              <div className="template-card-grid">
                {PHOTO_TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    className={`template-card ${selectedTemplateChoice === t.id ? 'selected' : ''}`}
                    onClick={() => {
                      // Select the template in the modal; wait for confirm
                      setSelectedTemplateChoice(t.id);
                    }}
                  >
                    <div className="template-thumb">
                      {/* Render SVG thumbnails for known templates */}
                      {t.id === 'Kasadyaan2025' && (
                        <div className="thumb-svg"><KasadyaanAnimated width={160} height={80} /></div>
                      )}
                      {t.id === 'FUCCS' && (
                        <div className="thumb-svg"><FUCCSLogo width={160} height={80} /></div>
                      )}
                      {t.id === 'D5' && (
                        <div className="thumb-svg"><D5Logo width={160} height={80} /></div>
                      )}
                      {t.id === 'FUture76' && (
                        <div className="thumb-svg"><FUture76Animated width={160} height={80} /></div>
                      )}
                      {/* Fallback placeholder */}
                      {![ 'Kasadyaan2025','FUCCS','D5','FUture76' ].includes(t.id) && (
                        <div className="thumb-box">{t.name}</div>
                      )}
                    </div>
                    <div className="template-meta">
                      <strong>{t.name}</strong>
                    </div>
                  </button>
                ))}
              </div>
              <div className="template-modal-footer">
                <button className="modal-btn cancel" onClick={() => setShowTemplateModal(false)}>Cancel</button>
                <button
                  className="modal-btn confirm"
                  disabled={!selectedTemplateChoice}
                  onClick={() => {
                    if (!selectedTemplateChoice) return;
                    setUploadTemplate(selectedTemplateChoice);
                    performUpload(selectedTemplateChoice);
                  }}
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Download Modal */}
      <DownloadModal
        isOpen={showDownloadModal}
        onClose={() => setShowDownloadModal(false)}
        downloadUrl={downloadUrl}
        fileName={`kasadyaan_${Date.now()}`}
      />
      {/* Snackbar notifications */}
      <Snackbar messages={messages} onClose={removeSnackbar} />
    </div>
  );
};

export default CaptureStation;