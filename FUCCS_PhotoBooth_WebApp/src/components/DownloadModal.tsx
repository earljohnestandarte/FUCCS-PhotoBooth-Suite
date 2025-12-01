import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { X, Copy, Check, Download } from 'lucide-react';
import './DownloadModal.css';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  downloadUrl: string;
  fileName?: string;
  gifBlob?: Blob | null;
}

const DownloadModal: React.FC<DownloadModalProps> = ({
  isOpen,
  onClose,
  downloadUrl,
  fileName = 'photo',
  gifBlob,
}) => {
  const [copied, setCopied] = useState(false);
  const [qrValue, setQrValue] = useState<string>('');

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [copied]);

  // Generate a short identifier for QR code instead of encoding the full data URL
  useEffect(() => {
    if (isOpen && downloadUrl) {
      // Create a short reference ID instead of using the full data URL
      const timestamp = Date.now();
      const shortRef = `${window.location.origin}?photo=${timestamp}`;
      setQrValue(shortRef);

      // Store the actual download URL in sessionStorage for retrieval
      sessionStorage.setItem(`photo_${timestamp}`, downloadUrl);
    }
  }, [isOpen, downloadUrl]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(downloadUrl);
    setCopied(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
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
              <h2 className="dialog-title">Download Your Photo</h2>
              <button
                className="dialog-close-btn"
                onClick={onClose}
                title="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="photo-dialog-content">
              <div className="download-modal-content">
                {qrValue && (
                  <>
                    <div className="qr-section">
                      <p className="section-label">Scan QR Code to Download</p>
                      <QRCodeSVG
                        value={qrValue}
                        size={180}
                        level="M"
                        includeMargin={true}
                        className="qr-code"
                      />
                    </div>

                    <div className="divider">or</div>
                  </>
                )}

                <div className="link-section">
                  <p className="section-label">Copy Download Link</p>
                  <div className="link-display">
                    <input
                      type="text"
                      value={downloadUrl}
                      readOnly
                      className="link-input"
                    />
                    <button
                      onClick={handleCopyLink}
                      className={`copy-btn ${copied ? 'copied' : ''}`}
                      title={copied ? 'Copied!' : 'Copy to clipboard'}
                    >
                      {copied ? <Check size={18} /> : <Copy size={18} />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>

                {gifBlob && (
                  <div className="link-section" style={{ marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
                    <p className="section-label">Download GIF</p>
                    <button
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = URL.createObjectURL(gifBlob);
                        link.download = `${fileName}_gif.gif`;
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                      className="copy-btn"
                      style={{ width: '100%', justifyContent: 'center' }}
                    >
                      <Download size={18} />
                      Download GIF
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="dialog-footer">
              <button
                className="dialog-btn dialog-btn-cancel"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DownloadModal;
