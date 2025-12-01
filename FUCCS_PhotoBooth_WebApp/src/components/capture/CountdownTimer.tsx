import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './CountdownTimer.css';

interface CountdownTimerProps {
  duration: number;
  onComplete: () => void;
  onCancel?: () => void;
  isActive: boolean;
  showText?: string;
  audioEnabled?: boolean;
}

const CountdownTimer: React.FC<CountdownTimerProps> = ({
  duration,
  onComplete,
  onCancel,
  isActive,
  showText = 'Get Ready!',
  audioEnabled = true,
}) => {
  const [count, setCount] = useState<number>(duration);
  const [showFlash, setShowFlash] = useState(false);

  // Play countdown sound
  const playSound = useCallback((type: 'tick' | 'capture') => {
    if (!audioEnabled) return;
    
    try {
      if (type === 'tick') {
        // Create a beep sound using Web Audio API
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = count === 1 ? 800 : 600; // Higher pitch for last second
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
      } else {
        // Camera shutter sound for capture
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 1000;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.5, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
      }
    } catch (error) {
      console.error('Error playing sound:', error);
    }
  }, [count, audioEnabled]);

  useEffect(() => {
    if (!isActive) {
      setCount(duration);
      return;
    }

    if (count === 0) {
      playSound('capture');
      setShowFlash(true);
      setTimeout(() => {
        setShowFlash(false);
        onComplete();
      }, 200);
      return;
    }

    const timer = setTimeout(() => {
      playSound('tick');
      setCount(count - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [count, isActive, duration, onComplete, playSound]);

  useEffect(() => {
    if (isActive) {
      setCount(duration);
    }
  }, [isActive, duration]);

  if (!isActive && count === duration) return null;

  return (
    <>
      <AnimatePresence>
        {isActive && (
          <motion.div
            className="countdown-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="countdown-container">
              {count > 0 ? (
                <>
                  <motion.div
                    className="countdown-text"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    {showText}
                  </motion.div>
                  
                  <motion.div
                    key={count}
                    className="countdown-number"
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    exit={{ scale: 0, rotate: 180 }}
                    transition={{ 
                      type: "spring",
                      stiffness: 200,
                      damping: 15
                    }}
                  >
                    {count}
                  </motion.div>

                  {/* Circular progress ring */}
                  <svg className="countdown-ring" viewBox="0 0 200 200">
                    <circle
                      className="countdown-ring-bg"
                      cx="100"
                      cy="100"
                      r="90"
                      strokeWidth="8"
                      fill="none"
                    />
                    <motion.circle
                      className="countdown-ring-progress"
                      cx="100"
                      cy="100"
                      r="90"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={565.5}
                      initial={{ strokeDashoffset: 0 }}
                      animate={{ 
                        strokeDashoffset: 565.5 - (565.5 * ((duration - count) / duration))
                      }}
                      transition={{ duration: 0.3 }}
                    />
                  </svg>

                  {onCancel && (
                    <motion.button
                      className="countdown-cancel"
                      onClick={onCancel}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Cancel
                    </motion.button>
                  )}
                </>
              ) : (
                <motion.div
                  className="countdown-capture-text"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1.2, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  SMILE!
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Camera flash effect */}
      <AnimatePresence>
        {showFlash && (
          <motion.div
            className="camera-flash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default CountdownTimer;
