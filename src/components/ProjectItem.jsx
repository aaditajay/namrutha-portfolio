import React from 'react';
import { motion } from 'framer-motion';

const ProjectItem = ({ index, project, onClick }) => {
  // Vibrant placeholder images
  const placeholders = [
    'https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1557682250-33bd709cbe85?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1604076913837-52ab5629fba9?auto=format&fit=crop&q=80&w=800',
    'https://images.unsplash.com/photo-1557683304-673a23048d34?auto=format&fit=crop&q=80&w=800'
  ];

  const imageSrc = placeholders[index % placeholders.length];

  return (
    <motion.div 
      className="project-item interactive"
      onClick={() => onClick({ ...project, imageSrc })}
      data-cursor-text="OPEN"
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ type: "spring", stiffness: 100, damping: 20 }}
    >
      <div className="project-item-content">
        <div className="project-image">
          <img src={imageSrc} alt={project.title} style={{ height: '200px', width: '100%', objectFit: 'cover', borderRadius: '8px' }} />
        </div>
        
        <div>
          <h3 className="project-name" style={{ color: '#111' }}>{project.title}</h3>
          <div className="project-preview-tags">
            {project.tags.map((tag, i) => <span key={i} style={{ color: '#333' }}>{tag}</span>)}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProjectItem;
