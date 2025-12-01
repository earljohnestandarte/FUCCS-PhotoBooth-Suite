import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { X, Trash2, Calendar, Clock, Share2, Camera } from 'lucide-react';
import { Image as ImageIcon } from 'lucide-react';
import photoService, { Photo } from '../services/photoService';
import './DisplayGallery.css';

interface PhotoDetailModalProps {
  selectedPhoto: Photo | null;
  onClose: () => void;
  adminMode?: boolean;
  onPhotoDeleted?: (photoId: number) => void;
}

const PhotoDetailModal: React.FC<PhotoDetailModalProps> = ({
  selectedPhoto,
  onClose,
  adminMode = false,
  onPhotoDeleted,
}) => {
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const handleDeletePhoto = useCallback(
    async (photoId: number) => {
      if (!adminMode) return;

      if (deleteConfirm === photoId) {
        try {
          await photoService.deletePhoto(photoId, 'admin123');
          setDeleteConfirm(null);
          onClose();
          onPhotoDeleted?.(photoId);
        } catch (error) {
          console.error('Delete error:', error);
          alert('Failed to delete photo');
        }
      } else {
        setDeleteConfirm(photoId);
        setTimeout(() => setDeleteConfirm(null), 3000);
      }
    },
    [adminMode, deleteConfirm, onClose, onPhotoDeleted]
  );

  return (
    <AnimatePresence>
      {selectedPhoto && (
        <motion.div
          className="photo-dialog-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="photo-dialog"
            initial={{ scale: 0.8, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.8, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="dialog-header">
              <h2 className="dialog-title">Photo Details</h2>
              <button 
                className="dialog-close-btn" 
                onClick={onClose}
                title="Close"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="photo-dialog-content">
              <img
                src={photoService.getPhotoUrl(selectedPhoto.file_name)}
                alt={`Photo ${selectedPhoto.file_name}`}
                className="photo-dialog-image"
              />
              
              <div className="photo-info-section">
                <div className="info-row">
                  <Calendar size={16} className="info-icon" />
                  <span className="info-label">Date:</span>
                  <span className="info-value">{new Date(selectedPhoto.created_at).toLocaleDateString()}</span>
                </div>
                
                <div className="info-row">
                  <Clock size={16} className="info-icon" />
                  <span className="info-label">Time:</span>
                  <span className="info-value">{new Date(selectedPhoto.created_at).toLocaleTimeString()}</span>
                </div>
                
                <div className="info-row">
                  <ImageIcon size={16} className="info-icon" />
                  <span className="info-label">Template:</span>
                  <span className="info-value">{selectedPhoto.template_name}</span>
                </div>
                
                <div className="info-row">
                  <Camera size={16} className="info-icon" />
                  <span className="info-label">Booth:</span>
                  <span className="info-value">{selectedPhoto.booth_id}</span>
                </div>
                
                <div className="qr-share-section">
                  <div className="section-header">
                    <Share2 size={18} />
                    <h4>Share This Photo</h4>
                  </div>
                  <QRCodeSVG
                    value={`${window.location.origin}${selectedPhoto.file_url}`}
                    size={120}
                    level="M"
                    includeMargin={true}
                    className="qr-code"
                  />
                </div>
              </div>
            </div>
            
            <div className="dialog-footer">
              <button 
                className="dialog-btn dialog-btn-cancel"
                onClick={onClose}
              >
                Close
              </button>
              {adminMode && (
                <button 
                  className={`dialog-btn dialog-btn-danger ${deleteConfirm === selectedPhoto.id ? 'confirm' : ''}`}
                  onClick={() => handleDeletePhoto(selectedPhoto.id)}
                >
                  <Trash2 size={16} />
                  {deleteConfirm === selectedPhoto.id ? 'Confirm Delete?' : 'Delete Photo'}
                </button>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PhotoDetailModal;
