import { useEffect, useRef, useState } from 'react';

const CustomCursor = () => {
  const cursorRef = useRef(null);
  const rafRef = useRef(null);
  const coordsRef = useRef({ x: -100, y: -100 });
  const [enabled, setEnabled] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(pointer: fine)').matches : false
  );
  const [isHovering, setIsHovering] = useState(false);
  const [cursorText, setCursorText] = useState('');

  useEffect(() => {
    const mediaQuery = window.matchMedia('(pointer: fine)');
    const handleChange = (e) => setEnabled(e.matches);
    mediaQuery.addEventListener?.('change', handleChange);
    return () => mediaQuery.removeEventListener?.('change', handleChange);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const flushPosition = () => {
      rafRef.current = null;
      if (cursorRef.current) {
        const { x, y } = coordsRef.current;
        cursorRef.current.style.transform = `translate3d(${x + 15}px, ${y + 25}px, 0)`;
      }
    };

    const updatePosition = (e) => {
      coordsRef.current.x = e.clientX;
      coordsRef.current.y = e.clientY;
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(flushPosition);
      }
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const interactiveEl = target.closest('a, button, .interactive');
      if (interactiveEl) {
        const dataText = target.closest('[data-cursor-text]')?.getAttribute('data-cursor-text') || '';
        setIsHovering(true);
        setCursorText((prev) => (prev === dataText ? prev : dataText));
      } else {
        setIsHovering(false);
        setCursorText((prev) => (prev === '' ? prev : ''));
      }
    };

    window.addEventListener('mousemove', updatePosition, { passive: true });
    window.addEventListener('mouseover', handleMouseOver, { passive: true });

    return () => {
      window.removeEventListener('mousemove', updatePosition);
      window.removeEventListener('mouseover', handleMouseOver);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      className={`custom-cursor ${isHovering ? 'hovering' : ''}`}
      aria-hidden="true"
    >
      {cursorText && (
        <div className="custom-cursor-text">
          {cursorText.split('|').map((line, idx) => (
            <span key={idx}>{line.trim()}</span>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomCursor;
