import React from 'react';
import Reveal from './Reveal';

const preloaded = new Set();

const preloadModalImage = (imageBase) => {
  if (!imageBase || preloaded.has(imageBase) || typeof document === 'undefined') return;
  preloaded.add(imageBase);
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.type = 'image/avif';
  link.href = `${imageBase}.avif`;
  document.head.appendChild(link);
};

const ProjectItem = React.memo(({ project, onClick }) => {
  const handlePrefetch = () => preloadModalImage(project.imageBase);

  return (
    <Reveal
      className="project-item interactive"
      onClick={() => onClick(project)}
      onPointerEnter={handlePrefetch}
      onFocus={handlePrefetch}
      onTouchStart={handlePrefetch}
      data-cursor-text="OPEN"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick(project);
        }
      }}
    >
      <div className="project-item-content">
        <div className="project-image">
          <picture>
            <source srcSet={`${project.imageBase}-sm.avif`} type="image/avif" />
            <source srcSet={`${project.imageBase}-sm.webp`} type="image/webp" />
            <img
              src={`${project.imageBase}-sm.webp`}
              alt={project.title}
              width="640"
              height="360"
              loading="lazy"
              decoding="async"
            />
          </picture>
        </div>

        <div>
          <h3 className="project-name">{project.title}</h3>
          <div className="project-preview-tags">
            {project.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
});

ProjectItem.displayName = 'ProjectItem';

export default ProjectItem;
