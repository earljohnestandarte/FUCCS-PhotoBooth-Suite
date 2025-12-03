import React, { useState, useCallback, useRef, useEffect } from 'react';
import Webcam from 'react-webcam';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  RotateCcw,
  Check,
  X,
  Smartphone,
  Monitor,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import CountdownTimer from './CountdownTimer';
import PhotoComposer from '../layouts/PhotoComposer';
import CompleteModal from './CompleteModal';
import {
  PhotoLayout,
  CapturedPhoto,
  CaptureSession,
  CountdownConfig
} from '../../types/layout.types';
import './MultiPhotoCapture.css';
import { useGifRecorder } from '../../hooks/useGifRecorder';

interface MultiPhotoCaptureProps {
  layout: PhotoLayout;
  onComplete: (photos: CapturedPhoto[], gifBlob?: Blob) => void;
  onCancel: () => void;
  countdownConfig?: CountdownConfig;
  boothId: string;
  templateName: string;
  layoutTemplate?: string;
}

const MultiPhotoCapture: React.FC<MultiPhotoCaptureProps> = ({
  layout,
  onComplete,
  onCancel,
  countdownConfig = {
    duration: 3,
    showVisual: true,
    showAudio: true,
    autoCapture: true,
    previewDuration: 2,
  },
  boothId,
  templateName,
  layoutTemplate = templateName,
}) => {
  const navigate = useNavigate();
  const webcamRef = useRef<Webcam>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inactivityTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const INACTIVITY_TIME = 1 * 60 * 1000; // 5 minutes

  const [session, setSession] = useState<CaptureSession>({
    id: `session-${Date.now()}`,
    layoutId: layout.id,
    photos: [],
    currentPhotoIndex: 0,
    totalPhotos: layout.photoCount,
    startTime: Date.now(),
    status: 'idle',
  });

  const [isCountdownActive, setIsCountdownActive] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [currentPreview, setCurrentPreview] = useState<string | null>(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [manualOrientation, setManualOrientation] = useState<'auto' | 'portrait' | 'landscape'>(layout.dimension === '2x6' ? 'landscape' : 'portrait');
  const [isPortrait, setIsPortrait] = useState(false);
  // When retaking a specific photo, prevent the capture flow from auto-sequencing
  const [preventAutoSequence, setPreventAutoSequence] = useState(false);

  const actualOrientation = manualOrientation === 'auto' ? isPortrait : manualOrientation === 'portrait';

  // --- GIF Recording ---
  const { startRecording, stopRecording, abortRecording, isRecording, isProcessing, progress } = useGifRecorder();
  const [gifBlob, setGifBlob] = useState<Blob | null>(null);

  // Auto-scroll to bottom on mount
  useEffect(() => {
    if (bottomRef.current) {
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 100);
    }
  }, []);

  // Inactivity detection
  useEffect(() => {
    const resetInactivityTimer = () => {
      if (inactivityTimeout.current) {
        clearTimeout(inactivityTimeout.current);
      }
      inactivityTimeout.current = setTimeout(() => {
        navigate('/capture');
      }, INACTIVITY_TIME);
    };

    const events = ['mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    events.forEach(event => window.addEventListener(event, resetInactivityTimer));

    resetInactivityTimer();

    return () => {
      events.forEach(event => window.removeEventListener(event, resetInactivityTimer));
      if (inactivityTimeout.current) {
        clearTimeout(inactivityTimeout.current);
      }
    };
  }, [navigate]);

  const getVideoConstraints = () => {
    // Requirement: If layout is 2x6, use Landscape
    if (layout.dimension === '2x6') {
      return { 
        width: { ideal: 1280 },
        height: { ideal: 720 },
        facingMode: 'user', 
        aspectRatio: { ideal: 16/9 }
      };
    }
    
    // Requirement: Otherwise (4x6 variants), use Portrait
    return { 
      width: { ideal: 720 }, //fixed to 720 for portrait
      height: { ideal: 720 },
      facingMode: 'user', 
      aspectRatio: { ideal: 16/9 }
    };
  };


  useEffect(() => {
    const handleOrientationChange = () => {
      if (manualOrientation === 'auto') {
        const portrait = window.matchMedia('(orientation: portrait)').matches;
        setIsPortrait(portrait);
      }
    };

    handleOrientationChange();
    window.addEventListener('orientationchange', handleOrientationChange);
    window.addEventListener('resize', handleOrientationChange);

    return () => {
      window.removeEventListener('orientationchange', handleOrientationChange);
      window.removeEventListener('resize', handleOrientationChange);
    };
  }, [manualOrientation]);

  // Start recording when the first countdown begins
  useEffect(() => {
    if (isCountdownActive && !isRecording && session.photos.length === 0 && webcamRef.current?.video) {
      const video = webcamRef.current.video;
      const { videoWidth, videoHeight } = video;
      startRecording(video, videoWidth, videoHeight);
    }
  }, [isCountdownActive, isRecording, session.photos.length, startRecording]);

  // Stop recording when session is complete
  useEffect(() => {
    const finishRecording = async () => {
      if (session.status === 'complete' && isRecording) {
        console.log('Stopping GIF recording...');
        const blob = await stopRecording();
        console.log('GIF recording stopped. Blob:', blob);
        setGifBlob(blob);
      }
    };
    finishRecording();
  }, [session.status, isRecording, stopRecording]);

  // --- Capture Logic ---

  const capturePhoto = useCallback(() => {
    const imageSrc = webcamRef.current?.getScreenshot();

    if (imageSrc) {
      const newPhoto: CapturedPhoto = {
        id: `photo-${Date.now()}`,
        dataUrl: imageSrc,
        timestamp: Date.now(),
        slotIndex: session.currentPhotoIndex,
        retakeCount: 0,
      };

      // Determine if this slot already had a photo (retake) so we can replace it
      const hadExisting = session.photos.some(p => p.slotIndex === session.currentPhotoIndex);
      const updatedPhotos = hadExisting
        ? [...session.photos.filter(p => p.slotIndex !== session.currentPhotoIndex), newPhoto]
        : [...session.photos, newPhoto];

      const isLastPhoto = session.currentPhotoIndex === layout.photoCount - 1;

      setSession(prev => ({
        ...prev,
        photos: updatedPhotos,
        // If we replaced an existing photo (retake), or we're preventing auto-sequence,
        // do not auto-advance the index. Otherwise advance unless it's the last photo.
        currentPhotoIndex: hadExisting || preventAutoSequence
          ? prev.currentPhotoIndex
          : (isLastPhoto ? prev.currentPhotoIndex : prev.currentPhotoIndex + 1),
        status: isLastPhoto ? 'complete' : 'preview',
      }));

      setCurrentPreview(imageSrc);
      setShowPreview(true);

      // Auto-sequence logic
      if (isLastPhoto) {
        setTimeout(() => {
          setSession(prev => ({ ...prev, status: 'complete' }));
          // We don't auto-complete here anymore to allow the user to see the buttons
        }, countdownConfig.previewDuration * 1000);
      } else {
        setTimeout(() => {
          setShowPreview(false);
          setCurrentPreview(null);
          // If we're currently preventing auto-sequence (e.g. user retook a specific photo),
          // stay idle so the user can manually capture the next one. Otherwise continue auto-flow.
          if (!preventAutoSequence) {
            setSession(prev => ({ ...prev, status: 'countdown' }));
            setIsCountdownActive(true);
          } else {
            setSession(prev => ({ ...prev, status: 'idle' }));
            // clear the flag so subsequent normal flows behave as expected
            setPreventAutoSequence(false);
          }
        }, countdownConfig.previewDuration * 1000);
      }
    }
  }, [session, layout.photoCount, countdownConfig.previewDuration, preventAutoSequence]);

  // --- Actions ---

  const startCapture = useCallback(() => {
    // Do not clear `preventAutoSequence` here; if we're retaking a specific photo
    // that flag should remain set so the next capture won't auto-sequence.
    setSession(prev => ({ ...prev, status: 'countdown' }));
    setIsCountdownActive(true);
  }, []);

  const handleCountdownComplete = useCallback(() => {
    setIsCountdownActive(false);
    setSession(prev => ({ ...prev, status: 'capturing' }));
    capturePhoto();
  }, [capturePhoto]);

  const retakeSpecificPhoto = useCallback((photoIndex: number) => {
    // When retaking a specific photo, prevent the subsequent automatic sequencing
    setIsCountdownActive(false);
    setPreventAutoSequence(true);
    setSession(prev => ({
      ...prev,
      photos: prev.photos.filter(p => p.slotIndex !== photoIndex),
      currentPhotoIndex: photoIndex,
      status: 'idle',
    }));
    setShowPreview(false);
    setCurrentPreview(null);
  }, []);

  // New function to reset the whole session (Start Over)
  const resetSession = useCallback(() => {
    abortRecording(); // Stop any active recording
    setSession({
      id: `session-${Date.now()}`,
      layoutId: layout.id,
      photos: [],
      currentPhotoIndex: 0,
      totalPhotos: layout.photoCount,
      startTime: Date.now(),
      status: 'idle',
    });
    setIsCountdownActive(false);
    setShowPreview(false);
    setCurrentPreview(null);
    setPreventAutoSequence(false);
    setGifBlob(null); // Clear previous blob
  }, [layout.id, layout.photoCount, abortRecording]);

  const removePhoto = useCallback((photoIndex: number) => {
    // Remove the photo and set focus to that slot so the next capture will replace it
    // and won't auto-advance (prevents unintended auto-sequencing).
    setSession(prev => ({
      ...prev,
      photos: prev.photos.filter(p => p.slotIndex !== photoIndex),
      currentPhotoIndex: photoIndex,
      status: 'idle',
    }));
    setPreventAutoSequence(true);
  }, []);

  const goToPhotoSlot = useCallback((index: number) => {
    if (index >= 0 && index < layout.photoCount) {
      setSession(prev => ({
        ...prev,
        currentPhotoIndex: index,
        status: 'idle',
      }));
      setShowPreview(false);
      setCurrentPreview(null);
    }
  }, [layout.photoCount]);

  const getProgress = () => {
    return (session.photos.length / layout.photoCount) * 100;
  };

  const hasPhotoInCurrentSlot = () => {
    return session.photos.some(p => p.slotIndex === session.currentPhotoIndex);
  };

  return (
    <div className="multi-photo-capture">
      {/* Processing Indicator */}
      {isProcessing && (
        <div className="gif-processing-overlay">
          <div className="gif-processing-content">
            <div className="spinner"></div>
            <p>Generating GIF... {progress}%</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="multi-capture-header">
        <div className="multi-capture-header-left">
          <button
            className="capture-back-btn"
            onClick={() => { abortRecording(); onCancel(); }}
            title="Back to layout selection"
          >
            <ChevronLeft size={20} />
            <span>Back</span>
          </button>
          <button
            className="capture-home-btn"
            onClick={() => { abortRecording(); navigate('/capture'); }}
            title="Back to modes"
          >
            <ChevronLeft size={20} />
            <span>Home</span>
          </button>
        </div>

        <div className="capture-layout-info">
          <h2>{layout.displayName}</h2>
          <div className="capture-progress">
            <span>Photo {session.currentPhotoIndex + 1} of {layout.photoCount}</span>
            <div className="capture-progress-bar">
              <div
                className="capture-progress-fill"
                style={{ width: `${getProgress()}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="capture-content">
        {/* Camera Section */}
        <div className="capture-camera-section">
          <div className={`capture-camera-wrapper ${actualOrientation ? 'portrait' : 'landscape'}`}>
            <Webcam
              ref={webcamRef}
              audio={false}
              screenshotFormat="image/jpeg"
              videoConstraints={getVideoConstraints()}
              className="capture-webcam"
            />
            {showPreview && (
              <div className="capture-preview" style={{ position: 'absolute', top: 0, left: 0, zIndex: 10 }}>
                <img src={currentPreview || ''} alt="Preview" />
                <div className="capture-preview-overlay">
                  <div className="capture-preview-text">
                    {session.currentPhotoIndex < layout.photoCount - 1
                      ? `Get ready for the next one...`
                      : 'Session Complete!'}
                  </div>
                </div>
              </div>
            )}

            {/* Slot Indicators */}
            <div className="capture-slot-indicators">
              {Array.from({ length: layout.photoCount }).map((_, index) => {
                const hasPhoto = session.photos.some(p => p.slotIndex === index);
                const isCurrent = index === session.currentPhotoIndex;

                return (
                  <button
                    key={index}
                    className={`capture-slot-indicator ${hasPhoto ? 'filled' : ''} ${isCurrent ? 'current' : ''}`}
                    onClick={() => goToPhotoSlot(index)}
                    disabled={isCountdownActive}
                  >
                    {hasPhoto ? <Check size={12} /> : index + 1}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Orientation controls (Only if appropriate) */}
          {layout.dimension !== '2x6' && layout.dimension !== '4x6-vertical' && (
            <div className="capture-orientation-controls">
              <button
                className={`orientation-btn ${manualOrientation === 'auto' ? 'active' : ''}`}
                onClick={() => setManualOrientation('auto')}
              >
                Auto
              </button>
              <button
                className={`orientation-btn ${manualOrientation === 'portrait' ? 'active' : ''}`}
                onClick={() => setManualOrientation('portrait')}
              >
                <Smartphone size={16} />
                Portrait
              </button>
              <button
                className={`orientation-btn ${manualOrientation === 'landscape' ? 'active' : ''}`}
                onClick={() => setManualOrientation('landscape')}
              >
                <Monitor size={16} />
                Landscape
              </button>
            </div>
          )}

          {/* --- CONTROLS --- */}
          <div className="capture-controls">

            {/* 1. Start / Resume State */}
            {!showPreview && !hasPhotoInCurrentSlot() && !isCountdownActive && (
              <>
                <button
                  className="capture-btn primary"
                  onClick={startCapture}
                >
                  <Camera size={24} />
                  {session.currentPhotoIndex === 0 ? "Capture" : "Resume"}
                </button>

                {/* Retake Button (Start Over) - visible if we have at least one photo and are paused */}
                {session.photos.length > 0 && (
                  <button
                    className="capture-btn secondary"
                    onClick={resetSession}
                    title="Start Over"
                  >
                    <RotateCcw size={20} />
                    Retake All
                  </button>
                )}
              </>
            )}

            {/* 2. Auto-Capture Status */}
            {isCountdownActive && (
              <div className="auto-capture-status">
                <span className="pulse-dot"></span> Automatic Mode Active...
              </div>
            )}

            {/* 3. Filled Slot State (Manual Retake specific) */}
            {hasPhotoInCurrentSlot() && !showPreview && !isCountdownActive && (
              <>
                <button
                  className="capture-btn secondary"
                  onClick={() => retakeSpecificPhoto(session.currentPhotoIndex)}
                >
                  <RotateCcw size={20} />
                  Retake This Photo
                </button>

                {session.currentPhotoIndex < layout.photoCount - 1 && (
                  <button
                    className="capture-btn primary"
                    onClick={() => goToPhotoSlot(session.currentPhotoIndex + 1)}
                  >
                    <ChevronRight size={20} />
                    Next Photo
                  </button>
                )}
              </>
            )}

            {/* 4. Completed State */}
            {session.photos.length === layout.photoCount && session.status === 'complete' && (
              <div className="capture-complete-actions" style={{ display: 'flex', gap: '12px' }}>
                {/* Retake (Start Over) Button next to Complete */}
                <button
                  className="capture-btn secondary"
                  onClick={resetSession}
                  style={{ flex: 1 }}
                >
                  <RotateCcw size={20} />
                  Retake All
                </button>

                <button
                  className="capture-btn success"
                  onClick={() => setShowCompleteModal(true)}
                  style={{ flex: 1 }}
                  disabled={isProcessing || isRecording}
                >
                  <Check size={20} />
                  {isProcessing ? 'Processing...' : 'Proceed'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Preview Section */}
        <div className="capture-preview-section">
          <h3>Layout Preview</h3>
          <div className="capture-layout-preview">
            <PhotoComposer
              layout={layout}
              photos={session.photos}
              overlayPath={layout.overlayPath}
              layoutTemplate={layoutTemplate}
            />
          </div>

          {/* Photo thumbnails */}
          <div className="capture-photo-thumbnails">
            {session.photos.map((photo) => (
              <div key={photo.id} className="capture-photo-thumbnail">
                <img src={photo.dataUrl} alt={`Slot ${photo.slotIndex + 1}`} />
                <div className="thumbnail-overlay">
                  <span className="thumbnail-number">{photo.slotIndex + 1}</span>
                  {!isCountdownActive && (
                    <button
                      className="thumbnail-remove"
                      onClick={() => removePhoto(photo.slotIndex)}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <CountdownTimer
        duration={countdownConfig.duration}
        onComplete={handleCountdownComplete}
        onCancel={() => setIsCountdownActive(false)}
        isActive={isCountdownActive}
        showText={`Photo ${session.currentPhotoIndex + 1} of ${layout.photoCount}`}
        audioEnabled={countdownConfig.showAudio}
      />
      <CompleteModal
        isOpen={showCompleteModal}
        onClose={() => setShowCompleteModal(false)}
        onConfirm={(orderResponse) => {
          console.log('Order created successfully:', orderResponse);
          console.log('Calling onComplete with GIF blob:', gifBlob);
          onComplete(session.photos, gifBlob || undefined);
        }}
        layout={layout}
        layoutId={layout.id}
        photos={session.photos}
        overlayPath={layout.overlayPath}
        pricePerStrip={25}
        gifBlob={gifBlob}
        layoutTemplate={layoutTemplate}
      />

      <div ref={bottomRef} style={{ height: 1, width: '100%' }} />
    </div>
  );
};

export default MultiPhotoCapture;