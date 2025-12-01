import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Download, Printer, ArrowRight, Grid2x2, Grid3x3, Share } from 'lucide-react';
import D5Animated from '../assets/images/ui/D5.svg?react';
import FU76Animated from '../assets/images/ui/fu@76-animated.svg?react';
import KasadyaanAnimated from '../assets/images/ui/kasadyaan-2025-animated.svg?react';
import './CaptureLanding.css';

const CaptureLanding: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Capture Modes - FUCCS Photobooth | Kasadyaan Festival 2025';
  }, []);

  const handleClassicMode = () => {
    navigate('/capture/classic');
  };

  const handlePhotostripsMode = () => {
    navigate('/capture/photostrips');
  };

  return (
    <div className="capture-landing">
      {/* Animated Background Design */}
      <BackgroundAnimation />

      {/* Header Section - Compact */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="landing-header"
      >
        <h1 className="landing-title">Choose Your Mode</h1>
        <p className="landing-subtitle">
          Capture memories with FUCCS Digital Photobooth
        </p>
      </motion.div>

      {/* Mode Selection Cards */}
      <div className="modes-container">
        {/* Classic Mode Card */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          whileHover={{ y: -8 }}
          className="mode-card classic-card"
          onClick={handleClassicMode}
        >
          <div className="mode-card-header">
            <div className='mode-details'>
              <h2 className="mode-title">Classic Mode</h2>
              <p className="mode-description">Digital downloads & share your photos to these galleries</p>
            </div>
            <span className="mode-badge free-badge">FREE</span>
          </div>

          {/* SVG Assets Grid - All 3 SVGs */}
          <div className="mode-visual classic-visual">
            <div className="svgs-showcase">
              <motion.div
                className="svg-card kasadyaan-card"
                animate={{ y: [0, -8, 0] }}
                transition={{
                  repeat: Infinity,
                  repeatType: 'reverse',
                  duration: 3,
                  delay: 0,
                }}
              >
                <KasadyaanAnimated className="showcase-svg kasadyaan-svg" />
              </motion.div>

              <motion.div
                className="svg-card d5-card"
                animate={{ y: [0, -8, 0] }}
                transition={{
                  repeat: Infinity,
                  repeatType: 'reverse',
                  duration: 3,
                  delay: 0.2,
                }}
              >
                <D5Animated className="showcase-svg d5-svg" />
              </motion.div>

              <motion.div
                className="svg-card fu76-card"
                animate={{ y: [0, -8, 0] }}
                transition={{
                  repeat: Infinity,
                  repeatType: 'reverse',
                  duration: 3,
                  delay: 0.4,
                }}
              >
                <FU76Animated className="showcase-svg fu76-svg" />
              </motion.div>
            </div>
          </div>

          {/* Features */}
          <div className="mode-features compact-features">
            <div className="feature compact-feature">
              <Download size={16} />
              <span>Download</span>
            </div>
            <div className="feature compact-feature">
              <Share size={16} />
              <span>Share</span>
            </div>
          </div>

          {/* CTA Button */}
          <button className="mode-button primary-button">
            <span>Start Capturing</span>
            <ArrowRight size={16} />
          </button>
        </motion.div>

        {/* Photostrips Mode Card */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.25, duration: 0.4 }}
          whileHover={{ y: -8 }}
          className="mode-card photostrips-card"
          onClick={handlePhotostripsMode}
        >
          <div className="mode-card-header">
            <div className='mode-details'>
              <h2 className="mode-title">Photostrips</h2>
              <p className="mode-description">Premium prints + digital copies</p>
            </div>
            <span className="mode-badge paid-badge">₱15-₱30</span>
          </div>

          {/* Photostrips & Layouts Preview */}
          <div className="mode-visual photostrips-visual">
            <div className="layouts-showcase">
              {/* Strip Layout */}
              <motion.div
                className="layout-item strip-layout"
                animate={{ scale: [1, 1.02, 1] }}
                transition={{
                  repeat: Infinity,
                  repeatType: 'reverse',
                  duration: 2.5,
                }}
              >
                <div className="strip-frame">
                  <div className="photo-slot sample"></div>
                  <div className="strip-divider"></div>
                  <div className="photo-slot sample"></div>
                  <div className="strip-divider"></div>
                  <div className="photo-slot sample"></div>
                </div>
                <div className="layout-label">2×6" Strip</div>
              </motion.div>

              {/* Grid Layout */}
              <motion.div
                className="layout-item grid-layout"
                animate={{ scale: [1, 1.02, 1] }}
                transition={{
                  repeat: Infinity,
                  repeatType: 'reverse',
                  duration: 2.5,
                  delay: 0.3,
                }}
              >
                <div className="grid-frame">
                  <div className="photo-slot sample"></div>
                  <div className="photo-slot sample"></div>
                  <div className="photo-slot sample"></div>
                  <div className="photo-slot sample"></div>
                </div>
                <div className="layout-label">4×6" Grid</div>
              </motion.div>

              {/* Single Layout */}
              <motion.div
                className="layout-item single-layout"
                animate={{ scale: [1, 1.02, 1] }}
                transition={{
                  repeat: Infinity,
                  repeatType: 'reverse',
                  duration: 2.5,
                  delay: 0.6,
                }}
              >
                <div className="single-frame">
                  <div className="photo-slot sample"></div>
                </div>
                <div className="layout-label">Single</div>
              </motion.div>
            </div>
          </div>

          {/* Features */}
          <div className="mode-features compact-features">
            <div className="feature compact-feature">
              <Printer size={16} />
              <span>Print</span>
            </div>
            <div className="feature compact-feature">
              <Download size={16} />
              <span>Digital</span>
            </div>
          </div>

          {/* CTA Button */}
          <button className="mode-button primary-button">
            <span>Start Creating</span>
            <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>

      {/* Footer Info - Minimal */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.3 }}
        className="landing-footer"
      >
        <p>FUCCS Photobooth • Kasadyaan 2025</p>
      </motion.div>
    </div>
  );
};

// Memoized Background Animation Component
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

export default CaptureLanding;
