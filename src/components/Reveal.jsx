import { useEffect, useRef, useState } from 'react';

let sharedObserver = null;
const callbacks = new WeakMap();

const getObserver = () => {
  if (sharedObserver || typeof IntersectionObserver === 'undefined') {
    return sharedObserver;
  }

  sharedObserver = new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const cb = callbacks.get(entry.target);
          if (cb) {
            cb();
            callbacks.delete(entry.target);
          }
          observer.unobserve(entry.target);
        }
      }
    },
    {
      threshold: 0.05,
      rootMargin: '0px 0px -24px 0px'
    }
  );

  return sharedObserver;
};

const Reveal = ({ as: Tag = 'div', className = '', delay = 0, children, ...props }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === 'undefined'
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;

    const observer = getObserver();
    if (!observer) return;

    callbacks.set(el, () => setVisible(true));
    observer.observe(el);

    return () => {
      callbacks.delete(el);
      observer.unobserve(el);
    };
  }, [visible]);

  const style = delay
    ? { ...props.style, '--reveal-delay': `${delay}ms` }
    : props.style;

  return (
    <Tag
      ref={ref}
      {...props}
      style={style}
      className={`reveal ${visible ? 'is-visible' : ''} ${className}`.trim()}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
