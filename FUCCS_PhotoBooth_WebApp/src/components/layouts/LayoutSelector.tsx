import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Grid3x3,
  Image,
  Layers,
  LayoutGrid,
  Check,
  Star,
  ChevronLeft
} from 'lucide-react';
import { PhotoLayout } from '../../types/layout.types';
import { PHOTO_LAYOUTS, LAYOUT_CATEGORIES } from '../../config/layouts.config';
import PhotoComposer from './PhotoComposer';
import './LayoutSelector.css';

type TemplateVariant = 'standard' | 'colored';

interface TemplateOption {
  id: TemplateVariant;
  name: string;
  description: string;
  backgroundColor: string;
  logoVariant: 'default' | 'colored';
}

interface LayoutSelectorProps {
  onSelectLayout: (layout: PhotoLayout, template?: string) => void;
  currentLayoutId?: string;
}

const LayoutSelector: React.FC<LayoutSelectorProps> = ({
  onSelectLayout,
  currentLayoutId,
}) => {
  const navigate = useNavigate();
  const [selectedCategory, setSelectedCategory] = useState('popular');
  const [hoveredLayout, setHoveredLayout] = useState<string | null>(null);
  const [selectedLayoutForTemplate, setSelectedLayoutForTemplate] = useState<PhotoLayout | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateVariant>('standard');
  const inactivityTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const INACTIVITY_TIME = 1 * 60 * 1000; // 5 minutes

  const templates: TemplateOption[] = [
    {
      id: 'standard',
      name: 'Standard',
      description: 'Classic white background with logo',
      backgroundColor: '#FFFFFF',
      logoVariant: 'default',
    },
    {
      id: 'colored',
      name: 'Colored Kasadyaan',
      description: 'White-bluish background with colored logo',
      backgroundColor: '#E8F4F8',
      logoVariant: 'colored',
    },
  ];

  // Get layouts for selected category
  const getLayoutsForCategory = useCallback(() => {
    const category = LAYOUT_CATEGORIES.find(cat => cat.id === selectedCategory);
    if (!category) return [];

    return category.layoutIds
      .map(id => PHOTO_LAYOUTS[id])
      .filter(Boolean);
  }, [selectedCategory]);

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

  // Get icon for category
  const getCategoryIcon = (categoryId: string) => {
    switch (categoryId) {
      case 'popular':
        return <Star size={20} />;
      case 'strips':
        return <Layers size={20} />;
      case 'singles':
        return <Image size={20} />;
      case 'grids':
        return <LayoutGrid size={20} />;
      default:
        return <Grid3x3 size={20} />;
    }
  };

  // Get layout preview SVG
  const getLayoutPreview = (layout: PhotoLayout) => {
    const { canvasWidth, canvasHeight, photoSlots, logoSlots, backgroundColor } = layout;
    const scale = 120 / Math.max(canvasWidth, canvasHeight);
    const viewWidth = canvasWidth * scale;
    const viewHeight = canvasHeight * scale;

    return (
      <svg
        width={viewWidth}
        height={viewHeight}
        viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
        className="layout-preview-svg"
      >
        {/* Background */}
        <rect
          x="0"
          y="0"
          width={canvasWidth}
          height={canvasHeight}
          fill={backgroundColor}
        />

        {/* Photo slots */}
        {photoSlots.map((slot, index) => (
          <g key={slot.id}>
            <rect
              x={slot.previewX}
              y={slot.y}
              width={slot.previewWidth}
              height={slot.height}
              fill="#A5C9CA"
              stroke="#7FA7A9"
              strokeWidth="2"
              rx="8"
            />
            <text
              x={slot.previewX + slot.previewWidth / 2}
              y={slot.y + slot.height / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#5A8385"
              fontSize="48"
              fontWeight="bold"
            >
              {index + 1}
            </text>
          </g>
        ))}

        {/* Logo slots */}
        {logoSlots.map(slot => (
          <g key={slot.id}>
            <rect
              x={slot.previewX}
              y={slot.y}
              width={slot.previewWitdth}
              height={slot.height}
              fill="#E8D5B7"
              stroke="#C9A876"
              strokeWidth="2"
              rx="8"
            />
            <text
              x={slot.x + slot.width / 2}
              y={slot.y + slot.height / 2}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#9B7F5A"
              fontSize="32"
              fontWeight="bold"
            >
              LOGO
            </text>
          </g>
        ))}

        {/* Overlay indicator */}
        {layout.hasOverlay && (
          <g>
            <rect
              x="0"
              y="0"
              width={canvasWidth}
              height={canvasHeight}
              fill="none"
              stroke="#4F46E5"
              strokeWidth="8"
              strokeDasharray="20 10"
              rx="8"
              opacity="0.5"
            />
            <text
              x={canvasWidth / 2}
              y={canvasHeight - 40}
              textAnchor="middle"
              fill="#4F46E5"
              fontSize="32"
              fontWeight="bold"
            >
              OVERLAY
            </text>
          </g>
        )}
      </svg>
    );
  };

  const layouts = getLayoutsForCategory();

  return (
    <div className="layout-selector">
      {/* Back Button */}
      <button
        className="layout-selector-back-btn"
        onClick={() => navigate('/capture')}
        title="Back to modes"
      >
        <ChevronLeft size={20} />
        <span>Back</span>
      </button>

      <div className="layout-selector-header">
        <h2 className="layout-selector-title">Choose Layout</h2>
        <p className="layout-selector-subtitle">Select a photo layout template</p>
      </div>

      {/* Category tabs */}
      <div className="layout-category-tabs">
        {LAYOUT_CATEGORIES.map(category => (
          <button
            key={category.id}
            className={`layout-category-tab ${selectedCategory === category.id ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category.id)}
          >
            {getCategoryIcon(category.id)}
            <span>{category.name}</span>
          </button>
        ))}
      </div>

      {/* Layout grid */}
      <div className="layout-grid">
        <AnimatePresence mode="wait">
          {layouts.map(layout => (
            <motion.div
              key={layout.id}
              className={`layout-item ${currentLayoutId === layout.id ? 'selected' : ''}`}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onMouseEnter={() => setHoveredLayout(layout.id)}
              onMouseLeave={() => setHoveredLayout(null)}
              onClick={() => {
                setSelectedLayoutForTemplate(layout);
                setSelectedTemplate('standard');
              }}
            >
              {/* Preview */}
              <div className="layout-preview">
                {getLayoutPreview(layout)}
                {layout.popular && (
                  <div className="layout-badge">
                    <Star size={12} />
                    Popular
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="layout-info">
                <h3 className="layout-name">{layout.displayName}</h3>
                <div className="layout-details">
                  <span className="layout-photo-count">
                    {layout.photoCount} {layout.photoCount === 1 ? 'Photo' : 'Photos'}
                  </span>
                  {layout.logoSlots.length > 0 && (
                    <span className="layout-logo-indicator">
                      • Logo
                    </span>
                  )}
                </div>
              </div>

              {/* Selection indicator */}
              {currentLayoutId === layout.id && (
                <div className="layout-selected-indicator">
                  <Check size={16} />
                </div>
              )}

              {/* Hover overlay */}
              <AnimatePresence>
                {hoveredLayout === layout.id && (
                  <motion.div
                    className="layout-hover-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="layout-hover-text">
                      Click to select
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Template Selection Modal */}
      <AnimatePresence>
        {selectedLayoutForTemplate && (
          <motion.div
            className="ls-template-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedLayoutForTemplate(null)}
          >
            <motion.div
              className="ls-template-modal"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="ls-modal-header">
                <h3>Select Template</h3>
                <button
                  className="ls-modal-close"
                  onClick={() => setSelectedLayoutForTemplate(null)}
                  title="Close"
                >
                  ×
                </button>
              </div>

              <div className="ls-template-options">
                {templates.map((template) => (
                  <motion.button
                    key={template.id}
                    className={`ls-template-option ${selectedTemplate === template.id ? 'selected' : ''}`}
                    onClick={() => setSelectedTemplate(template.id)}
                  >
                    <div className="ls-template-preview">
                      <PhotoComposer
                        layout={selectedLayoutForTemplate}
                        photos={[]}
                        layoutTemplate={template.id}
                      />
                    </div>
                    <div className="ls-template-info">
                      <strong>{template.name}</strong>
                      <p>{template.description}</p>
                    </div>
                    {selectedTemplate === template.id && (
                      <div className="ls-template-checkmark">✓</div>
                    )}
                  </motion.button>
                ))}
              </div>

              <div className="ls-modal-footer">
                <button
                  className="ls-modal-btn cancel"
                  onClick={() => setSelectedLayoutForTemplate(null)}
                >
                  Cancel
                </button>
                <button
                  className="ls-modal-btn confirm"
                  onClick={() => {
                    if (selectedLayoutForTemplate) {
                      onSelectLayout(selectedLayoutForTemplate, selectedTemplate);
                      setSelectedLayoutForTemplate(null);
                    }
                  }}
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LayoutSelector;
