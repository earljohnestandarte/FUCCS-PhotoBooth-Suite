import { useState, useCallback } from 'react';
import { SnackbarMessage, SnackbarType } from '../components/Snackbar';

export const useSnackbar = () => {
  const [messages, setMessages] = useState<SnackbarMessage[]>([]);

  const showSnackbar = useCallback(
    (message: string, type: SnackbarType = 'info', duration = 5000) => {
      const id = `snackbar-${Date.now()}-${Math.random()}`;

      setMessages((prev) => [...prev, { id, message, type, duration }]);

      if (duration > 0) {
        setTimeout(() => {
          removeSnackbar(id);
        }, duration);
      }

      return id;
    },
    []
  );

  const removeSnackbar = useCallback((id: string) => {
    setMessages((prev) => prev.filter((msg) => msg.id !== id));
  }, []);

  const success = useCallback(
    (message: string, duration?: number) =>
      showSnackbar(message, 'success', duration),
    [showSnackbar]
  );

  const error = useCallback(
    (message: string, duration?: number) =>
      showSnackbar(message, 'error', duration),
    [showSnackbar]
  );

  const info = useCallback(
    (message: string, duration?: number) =>
      showSnackbar(message, 'info', duration),
    [showSnackbar]
  );

  const warning = useCallback(
    (message: string, duration?: number) =>
      showSnackbar(message, 'warning', duration),
    [showSnackbar]
  );

  return {
    messages,
    showSnackbar,
    removeSnackbar,
    success,
    error,
    info,
    warning,
  };
};
