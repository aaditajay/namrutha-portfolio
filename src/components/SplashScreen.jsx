import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SplashScreen = ({ onComplete }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    try {
      window.sessionStorage.setItem('nams_splash_seen', '1');
    } catch {
      // Ignore storage restrictions
    }

    let finishTimer;
    const hideTimer = setTimeout(() => {
      setIsVisible(false);
      finishTimer = setTimeout(onComplete, 450);
    }, 1100);

    return () => {
      clearTimeout(hideTimer);
      clearTimeout(finishTimer);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          className="splash-screen"
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: 'easeInOut' }}
        >
          <div className="splash-content">
            <motion.img
              src="/Images/nlogo.webp"
              alt="Namrutha Bhasi logo"
              className="splash-logo"
              width="240"
              height="132"
              decoding="sync"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            />
            <motion.div
              className="splash-line"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.85, delay: 0.15, ease: 'easeInOut' }}
              style={{ transformOrigin: 'left center', width: '100%' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SplashScreen;
