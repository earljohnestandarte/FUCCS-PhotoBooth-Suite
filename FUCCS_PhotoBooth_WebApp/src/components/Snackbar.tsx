import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';
import './Snackbar.css';

export type SnackbarType = 'success' | 'error' | 'info' | 'warning';

export interface SnackbarMessage {
  id: string;
  message: string;
  type: SnackbarType;
  duration?: number;
}

interface SnackbarProps {
  messages: SnackbarMessage[];
  onClose: (id: string) => void;
}

const getIcon = (type: SnackbarType) => {
  switch (type) {
    case 'success':
      return <CheckCircle size={20} />;
    case 'error':
      return <AlertCircle size={20} />;
    case 'info':
      return <Info size={20} />;
    case 'warning':
      return <AlertCircle size={20} />;
    default:
      return <Info size={20} />;
  }
};

const Snackbar: React.FC<SnackbarProps> = ({ messages, onClose }) => {
  return (
    <div className="snackbar-container">
      <AnimatePresence mode="popLayout">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            className={`snackbar snackbar-${msg.type}`}
            initial={{ opacity: 0, y: 20, x: 100 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: -20, x: 100 }}
            transition={{ type: 'spring', damping: 15, stiffness: 300 }}
          >
            <div className="snackbar-content">
              <div className="snackbar-icon">{getIcon(msg.type)}</div>
              <span className="snackbar-message">{msg.message}</span>
            </div>
            <button
              className="snackbar-close"
              onClick={() => onClose(msg.id)}
              title="Close"
            >
              <X size={18} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default Snackbar;
