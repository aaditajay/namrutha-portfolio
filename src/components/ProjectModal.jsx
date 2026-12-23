import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const toExternalUrl = (url) => (url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`);

const ProjectModal = ({ project, onClose, labels = {} }) => {
  const {
    liveDemoLabel = 'Live Demo ↗',
    githubLabel = 'GitHub ↗',
    keyFeaturesLabel = 'Key Features',
    technologiesLabel = 'Technologies'
  } = labels;
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!project) return;

    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="project-modal-overlay"
          data-lenis-prevent
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
        >
          <motion.div
            className="project-modal-content"
            data-lenis-prevent
            data-lenis-prevent-wheel
            data-lenis-prevent-touch
            initial={{ y: 32, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 16, opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="project-modal-close interactive"
              onClick={onClose}
              aria-label="Close project details"
              data-cursor-text="CLOSE"
            >
              &times;
            </button>

            <div
              ref={scrollRef}
              className="project-modal-scroll"
              data-lenis-prevent
              data-lenis-prevent-wheel
              data-lenis-prevent-touch
            >
              <picture>
                <source srcSet={`${project.imageBase}.avif`} type="image/avif" />
                <source srcSet={`${project.imageBase}.webp`} type="image/webp" />
                <img
                  src={project.image}
                  alt={`${project.title} project preview`}
                  className="project-modal-image"
                  width="1000"
                  height="563"
                  decoding="async"
                />
              </picture>

              <div className="project-modal-body">
                <div className="project-modal-header">
                  <div className="project-modal-heading-group">
                    <h2 id="project-modal-title" className="project-modal-title">
                      {project.title}
                    </h2>
                    <div className="project-modal-tags">
                      {project.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </div>

                  {(project.link || project.github) && (
                    <div className="modal-links">
                      {project.link && (
                        <a
                          href={toExternalUrl(project.link)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="modal-link-primary interactive"
                          data-cursor-text="VISIT"
                        >
                          {liveDemoLabel}
                        </a>
                      )}
                      {project.github && (
                        <a
                          href={toExternalUrl(project.github)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="modal-link-secondary interactive"
                          data-cursor-text="CODE"
                        >
                          {githubLabel}
                        </a>
                      )}
                    </div>
                  )}
                </div>

                <p className="project-modal-desc">{project.description}</p>

                <div className="project-modal-grid">
                  {project.features && project.features.length > 0 && (
                    <div>
                      <h3 className="modal-section-title">{keyFeaturesLabel}</h3>
                      <ul className="project-modal-features">
                        {project.features.map((f, i) => (
                          <li key={`${f}-${i}`}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <h3 className="modal-section-title">{technologiesLabel}</h3>
                    <p className="project-modal-tech">{project.technologies}</p>
                    {project.dataset && (
                      <div style={{ marginTop: '1.25rem' }}>
                        <h3 className="modal-section-title">Dataset</h3>
                        <p className="project-modal-tech">{project.dataset}</p>
                      </div>
                    )}
                    {project.architecture && (
                      <div style={{ marginTop: '1.25rem' }}>
                        <h3 className="modal-section-title">Architecture</h3>
                        <p className="project-modal-tech">{project.architecture}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProjectModal;
