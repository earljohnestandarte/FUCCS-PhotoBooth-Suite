import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { 
  Camera, 
  Image, 
  Users, 
  Activity, 
  Layers, 
  Save, 
  Grid3x3, 
  RefreshCw, 
  QrCode,
  Aperture,
  Monitor
} from 'lucide-react';
import { motion } from 'framer-motion';
import photoService from '../services/photoService';
import { PHOTOBOOTH_CONFIG } from '../config/api';
import KasadyaanAnimated from '../assets/images/ui/kasadyaan-2025-animated.svg?react';
import CCSGlass from '../assets/images/ui/ccs-square.svg?react';
import './HomePage.css';

const HomePage: React.FC = () => {
  const [stats, setStats] = useState({
    totalPhotos: 0,
    recentPhotos: 0,
    activeBooths: 1,
  });

  const fetchStats = useCallback(async () => {
    try {
      const response = await photoService.getPhotosByTemplate(PHOTOBOOTH_CONFIG.EVENT_NAME, 1, 1);
      setStats({
        totalPhotos: response.total,
        recentPhotos: Math.min(response.total, 10), // Last 10 photos
        activeBooths: 1, // Static for now
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  }, []);

  useEffect(() => {
    // Set page title
    document.title = 'Home - FUCCS Photobooth | Kasadyaan Festival 2025';
    
    fetchStats();
    const interval = setInterval(fetchStats, 30000); // Update every 30 seconds (reduced frequency for performance)
    return () => clearInterval(interval);
  }, [fetchStats]);

  return (
    <div className="home-page">
      {/* Animated Background Design */}
      <BackgroundAnimation />
      <div className="home-hero">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="hero-content"
        >
          <div className="kasadyaan-logo-container">
            <KasadyaanAnimated className="kasadyaan-logo-animated" />
          </div>
          <h2 className="hero-subtitle">Digital Photobooth System</h2>
          <p className="hero-description">
            Capture, create, and share unforgettable moments from the festival.
          </p>
        </motion.div>
      </div>

      <div className="main-actions">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <Link to="/capture" className="action-card">
            <div className="action-icon">
              <Camera size={40} />
            </div>
            <h3>Capture Station</h3>
            <p>Professional photo capture with live previews and themed festival frames.</p>
            <div className="action-features">
              <div className="feature-item">
                <Aperture size={16} className="feature-icon" />
                <span>Live Camera Preview</span>
              </div>
              <div className="feature-item">
                <Layers size={16} className="feature-icon" />
                <span>Custom Festival Overlays</span>
              </div>
              <div className="feature-item">
                <Save size={16} className="feature-icon" />
                <span>Instant Cloud Save</span>
              </div>
            </div>
            <button className="action-button glass-button">
              <span>Open Camera</span>
            </button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="stats-container-vertical"
        >
          {/* CCS Glass Logo at top */}
          <div className="ccs-glass-header">
            <CCSGlass className="ccs-glass-logo" />
          </div>
          <div className="stat-card">
            <Camera className="stat-icon" size={28} />
            <div className="stat-content">
              <div className="stat-value">{stats.totalPhotos}</div>
              <div className="stat-label">Photos Captured</div>
            </div>
          </div>
          <div className="stat-card">
            <Activity className="stat-icon" size={28} />
            <div className="stat-content">
              <div className="stat-value">{stats.recentPhotos}</div>
              <div className="stat-label">Recent Photos</div>
            </div>
          </div>
          <div className="stat-card">
            <Users className="stat-icon" size={28} />
            <div className="stat-content">
              <div className="stat-value">{stats.activeBooths}</div>
              <div className="stat-label">Active Booths</div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          <Link to="/gallery" className="action-card">
            <div className="action-icon">
              <Image size={40} />
            </div>
            <h3>Display Gallery</h3>
            <p>A dynamic, self-updating mosaic of all photos captured during the event.</p>
            <div className="action-features">
              <div className="feature-item">
                <Grid3x3 size={16} className="feature-icon" />
                <span>Logo Mosaic & Grid View</span>
              </div>
              <div className="feature-item">
                <RefreshCw size={16} className="feature-icon" />
                <span>Real-time Photo Updates</span>
              </div>
              <div className="feature-item">
                <QrCode size={16} className="feature-icon" />
                <span>Easy QR Code Sharing</span>
              </div>
            </div>
            <button className="action-button glass-button">
              <span>View Gallery</span>
            </button>
          </Link>
        </motion.div>
      </div>

      <div className="footer-info">
        <p>Foundation University • College of Computer Studies</p>
        <p>Kasadyaan Festival 2025 - Celebrating Culture & Innovation</p>
      </div>

      {/* SVG Filter removed for performance */}
    </div>
  );
};

// Memoized Background Animation Component for performance
const BackgroundAnimation = React.memo(() => (
  <div className="animated-bg-container">
    <div className="bg-card-wrapper top-left">
      <div className="bg-dot"></div>
      <div className="bg-card">
        <div className="bg-ray"></div>
        <div className="bg-line topl"></div>
        <div className="bg-line leftl"></div>
        <div className="bg-line bottoml"></div>
        <div className="bg-line rightl"></div>
      </div>
    </div>
    <div className="bg-card-wrapper bottom-right">
      <div className="bg-dot"></div>
      <div className="bg-card">
        <div className="bg-ray"></div>
        <div className="bg-line topl"></div>
        <div className="bg-line leftl"></div>
        <div className="bg-line bottoml"></div>
        <div className="bg-line rightl"></div>
      </div>
    </div>
  </div>
));

BackgroundAnimation.displayName = 'BackgroundAnimation';

export default HomePage;
