import { useCallback, useEffect, useRef, useState } from 'react';
import { nanoid } from '../utils/nanoid';

const DEFAULT_DURATION = 3600;

const useToast = () => {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const pushToast = useCallback((message, type = 'success', duration = DEFAULT_DURATION) => {
    const id = nanoid();
    setToasts((prev) => [...prev, { id, message, type }]);
    timers.current[id] = setTimeout(() => removeToast(id), duration);
    return id;
  }, [removeToast]);

  useEffect(() => () => Object.values(timers.current).forEach(clearTimeout), []);

  return { toasts, pushToast, removeToast };
};

export default useToast;
