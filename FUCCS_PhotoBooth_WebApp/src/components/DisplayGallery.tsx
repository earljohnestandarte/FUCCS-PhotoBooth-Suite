import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, Grid, Image as ImageIcon, Lock, Unlock, Maximize2, Minimize2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import photoService, { Photo } from '../services/photoService';
import { API_ENDPOINTS, PHOTOBOOTH_CONFIG, PHOTO_TEMPLATES } from '../config/api';
import KasadyaanAnimated from '../assets/images/ui/kasadyaan-2025-animated.svg?react';
import D5Animated from '../assets/images/ui/D5.svg?react';
import FU76Animated from '../assets/images/ui/fu@76-animated.svg?react';
import FUCCS from '../assets/images/ui/fuccs.svg?react';
import { KasadyaanMosaic, FUCCSMosaic, D5Mosaic, FUture76Mosaic } from './MosaicTemplates';
import PhotoDetailModal from './PhotoDetailModal';
import './DisplayGallery.css';
import { io } from 'socket.io-client';

const DisplayGallery: React.FC = () => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [displayMode, setDisplayMode] = useState<'mosaic' | 'grid'>('mosaic');
  const [totalPhotos, setTotalPhotos] = useState(0);
  const [adminMode, setAdminMode] = useState(false);
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState(PHOTO_TEMPLATES[0].id);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const fetchPhotos = useCallback(async () => {
    try {
      const response = await photoService.getPhotosByTemplate(
        selectedTemplate,
        1,
        PHOTOBOOTH_CONFIG.MAX_PHOTOS_DISPLAY
      );
      
      // Only update state if data actually changed
      setPhotos((prevPhotos) => {
        // Compare first few photos to detect if anything new arrived
        if (prevPhotos.length > 0 && response.data.length > 0) {
          // If the first photo ID is different, new photos arrived
          if (prevPhotos[0].id !== response.data[0].id) {
            return response.data;
          }
          // Otherwise keep the previous state to avoid re-renders
          return prevPhotos;
        }
        return response.data;
      });
      
      setTotalPhotos(response.total);
    } catch (error) {
      console.error('Error fetching photos:', error);
    }
  }, [selectedTemplate]);

  const handleAdminToggle = () => {
    if (!adminMode) {
      setShowPasswordPrompt(true);
    } else {
      setAdminMode(false);
      setAdminPassword('');
    }
  };

  const handlePasswordSubmit = () => {
    if (adminPassword === 'admin123') {
      setAdminMode(true);
      setShowPasswordPrompt(false);
      setAdminPassword('');
    } else {
      alert('Incorrect password');
      setAdminPassword('');
    }
  };

  const handleSelectedPhotoChange = useCallback((photo: Photo | null) => {
    setSelectedPhoto(photo);
  }, []);

  const handlePhotoDeleted = useCallback((photoId: number) => {
    setPhotos(photos.filter(p => p.id !== photoId));
    setTotalPhotos(totalPhotos - 1);
    alert('Photo deleted successfully');
  }, [photos, totalPhotos]);

  useEffect(() => {
    // Set page title
    document.title = 'Display Gallery - FUCCS Photobooth | Kasadyaan Festival 2025';
    
    fetchPhotos();
    // const interval = setInterval(fetchPhotos, 1000); // Fetch every 1 second
    // return () => clearInterval(interval);
  }, [fetchPhotos]); // Dependency on fetchPhotos

  


  useEffect(() => {
    // connect to websocket
    const socket = io(API_ENDPOINTS.SOCKET_URL, {
      transports: ["websocket"],
      secure: true,
      rejectUnauthorized: false,
    });

    socket.on("connect", () => {
      console.log("Connected to WebSocket:", socket.id);
    });

    // When backend says new photo added
    socket.on("newPhoto: updated", (newPhoto) => {
      console.log("Realtime new photo received:", newPhoto);
      fetchPhotos();
      GridView();

      
      console.log("mana fetch boss")
      
    });

    return () => {
      socket.disconnect();
    };
  }, []);
















  
  // Memoize the mosaic component to prevent re-renders when dropdown state changes
  const mosaicComponent = useMemo(() => {
    switch(selectedTemplate) {
      case 'Kasadyaan2025':
        return <KasadyaanMosaic photos={photos} setSelectedPhoto={handleSelectedPhotoChange} isFullscreen={isFullscreen} />;
      case 'FUCCS':
        return <FUCCSMosaic photos={photos} setSelectedPhoto={handleSelectedPhotoChange} isFullscreen={isFullscreen} />;
      case 'D5':
        return <D5Mosaic photos={photos} setSelectedPhoto={handleSelectedPhotoChange} isFullscreen={isFullscreen} />;
      case 'FUture76':
        return <FUture76Mosaic photos={photos} setSelectedPhoto={handleSelectedPhotoChange} isFullscreen={isFullscreen} />;
      default:
        return <KasadyaanMosaic photos={photos} setSelectedPhoto={handleSelectedPhotoChange} isFullscreen={isFullscreen} />;
    }
  }, [selectedTemplate, photos, isFullscreen, handleSelectedPhotoChange]);

  const MosaicLogo = useCallback(() => {
    return (
      <div className={`mosaic-wrapper ${isFullscreen ? 'fullscreen' : ''}`}>
        {mosaicComponent}
        <button 
          className="fullscreen-btn"
          onClick={() => setIsFullscreen(!isFullscreen)}
          title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
        >
          {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
        </button>
      </div>
    );
  }, [mosaicComponent, isFullscreen]);

  // Group photos by date - moved outside of useCallback to fix hooks error
  const groupedPhotos = useMemo(() => {
    const groups: { [key: string]: Photo[] } = {};
    
    photos.forEach((photo) => {
      const date = new Date(photo.created_at);
      const dateKey = date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(photo);
    });
    
    // Sort dates in descending order (newest first)
    return Object.entries(groups).sort((a, b) => {
      const dateA = new Date(a[1][0].created_at);
      const dateB = new Date(b[1][0].created_at);
      return dateB.getTime() - dateA.getTime();
    });
  }, [photos]);

  const GridView = useCallback(() => {
    return (
      <div className="grid-container">
        <AnimatePresence>
          {groupedPhotos.map(([date, datePhotos], groupIndex) => (
            <motion.div
              key={date}
              className="date-group"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: groupIndex * 0.1 }}
            >
              <div className="date-header">
                <span className="date-title">{date}</span>
                <span className="date-count">{datePhotos.length} photo{datePhotos.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="date-photos">
                {datePhotos.map((photo, index) => (
                  <motion.div
                    key={photo.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ delay: index * 0.03 }}
                    className="grid-item"
                    onClick={() => handleSelectedPhotoChange(photo)}
                  >
                    <img
                      src={photoService.getPhotoUrl(photo.file_name)}
                      alt={`Photo ${photo.id}`}
                      loading="lazy"
                    />
                    <div className="grid-item-overlay">
                      <span className="photo-time">
                        {new Date(photo.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    );
  }, [groupedPhotos, handleSelectedPhotoChange]);

  return (
    <div className="display-gallery">
      <header className="gallery-header">
        <div className="header-container">
          {/* Left Section: Logo */}
          <div className="header-left">
            <Link to="/" className="logo-button" aria-label="Go to home">
              <KasadyaanAnimated className="gallery-logo" />
            </Link>
          </div>
          
          {/* Right Section: Icon Controls */}
          <div className="header-right">
            <div className="icon-group">
              <button
                className={`toggle-btn ${displayMode === 'mosaic' ? 'active' : ''}`}
                onClick={() => setDisplayMode('mosaic')}
                title="Mosaic View"
              >
                <Grid size={18} />
              </button>
              <button
                className={`toggle-btn ${displayMode === 'grid' ? 'active' : ''}`}
                onClick={() => setDisplayMode('grid')}
                title="Grid View"
              >
                <ImageIcon size={18} />
              </button>

              <button 
                className="refresh-btn" 
                onClick={fetchPhotos} 
                disabled={loading}
                title="Refresh Photos"
              >
                <RefreshCw size={18} className={loading ? 'spinning' : ''} />
              </button>

              <button 
                className="admin-btn ${adminMode ? 'active' : ''}" 
                onClick={handleAdminToggle}
                title={adminMode ? 'Exit Admin Mode' : 'Enter Admin Mode'}
              >
                {adminMode ? <Unlock size={18} /> : <Lock size={18} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="template-tabs-container">
          <div className="template-tabs">
            {PHOTO_TEMPLATES.map((template) => {
              let TemplateIcon;
              switch(template.id) {
                case 'Kasadyaan2025':
                  TemplateIcon = KasadyaanAnimated;
                  break;
                case 'FUCCS':
                  TemplateIcon = FUCCS;
                  break;
                case 'D5':
                  TemplateIcon = D5Animated;
                  break;
                case 'FUture76':
                  TemplateIcon = FU76Animated;
                  break;
                default:
                  TemplateIcon = KasadyaanAnimated;
              }

              return (
                <motion.button
                  key={template.id}
                  className={`template-tab ${selectedTemplate === template.id ? 'active' : ''}`}
                  onClick={() => setSelectedTemplate(template.id)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <TemplateIcon className="template-tab-icon" />
                </motion.button>
              );
            })}
          </div>
        </div>

      <div className="gallery-content">
        {displayMode === 'mosaic' ? <MosaicLogo /> : <GridView />}
      </div>

      {/* Photo Detail Modal */}
      <PhotoDetailModal
        selectedPhoto={selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
        adminMode={adminMode}
        onPhotoDeleted={handlePhotoDeleted}
      />

      {/* Password Prompt Modal */}
      <AnimatePresence>
        {showPasswordPrompt && (
          <motion.div
            className="password-dialog-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setShowPasswordPrompt(false);
              setAdminPassword('');
            }}
          >
            <motion.div
              className="password-dialog"
              initial={{ scale: 0.8, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="dialog-header">
                <h2 className="dialog-title">Admin Access</h2>
                <button 
                  className="dialog-close-btn" 
                  onClick={() => {
                    setShowPasswordPrompt(false);
                    setAdminPassword('');
                  }}
                  title="Close"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="dialog-body">
                <p className="dialog-description">
                  Please enter the administrator password to access admin features.
                </p>
                <div className="input-group">
                  <Lock size={18} className="input-icon" />
                  <input
                    type="password"
                    className="dialog-input"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handlePasswordSubmit()}
                    placeholder="Enter password"
                    autoFocus
                  />
                </div>
              </div>
              
              <div className="dialog-footer">
                <button 
                  className="dialog-btn dialog-btn-cancel"
                  onClick={() => {
                    setShowPasswordPrompt(false);
                    setAdminPassword('');
                  }}
                >
                  Cancel
                </button>
                <button 
                  className="dialog-btn dialog-btn-primary"
                  onClick={handlePasswordSubmit}
                >
                  <Unlock size={16} />
                  Authenticate
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DisplayGallery;
