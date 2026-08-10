import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ProjectModal = ({ project, onClose }) => {
  // Prevent scrolling when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  if (!project) return null;

  return (
    <AnimatePresence>
      <motion.div 
        className="project-modal-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div 
          className="project-modal-content"
          initial={{ y: 50, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 20, opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()} // prevent clicks inside from closing
        >
          <button className="project-modal-close interactive" onClick={onClose} data-cursor-text="CLOSE">&times;</button>
          
          <img src={project.imageSrc} alt={project.title} className="project-modal-image" />
          
          <div className="project-modal-body">
            <div>
              <h2 className="project-modal-title">{project.title}</h2>
              <div className="project-modal-tags">
                {project.tags.map((tag, i) => <span key={i}>{tag}</span>)}
              </div>
            </div>

            <p style={{ fontSize: '1.1rem', lineHeight: '1.6', opacity: 0.9 }}>{project.description}</p>

            <div className="project-modal-grid">
              {project.features && (
                <div>
                  <h3 className="modal-section-title">Key Features</h3>
                  <ul style={{ listStyleType: 'disc', paddingLeft: '1.25rem', opacity: 0.9, lineHeight: '1.6' }}>
                    {project.features.map((f, i) => <li key={i}>{f}</li>)}
                  </ul>
                </div>
              )}

              <div>
                <h3 className="modal-section-title">Technologies</h3>
                <p style={{ opacity: 0.9, lineHeight: '1.6' }}>{project.technologies}</p>
                
                {(project.link || project.github) && (
                  <div className="modal-links" style={{ marginTop: '2rem' }}>
                    {project.link && <a href={`https://${project.link}`} target="_blank" rel="noreferrer" className="interactive" data-cursor-text="VISIT">Live Demo ↗</a>}
                    {project.github && <a href={`https://${project.github}`} target="_blank" rel="noreferrer" className="interactive" data-cursor-text="CODE">GitHub ↗</a>}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ProjectModal;
