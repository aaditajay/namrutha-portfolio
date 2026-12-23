import React from 'react';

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

const ProjectItem = React.memo(({ project, onClick, isClone = false }) => {
  const handlePrefetch = () => preloadModalImage(project.imageBase);
  const HeadingTag = isClone ? 'p' : 'h3';

  return (
    <article
      className="project-item interactive"
      onClick={() => onClick(project)}
      onPointerEnter={handlePrefetch}
      onFocus={handlePrefetch}
      onTouchStart={handlePrefetch}
      data-cursor-text="OPEN"
      role="button"
      tabIndex={isClone ? -1 : 0}
      aria-label={isClone ? undefined : `Open project details for ${project.title}`}
      onKeyDown={(e) => {
        if (isClone) return;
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
              alt={isClone ? '' : `${project.title} project preview`}
              width="640"
              height="360"
              loading="lazy"
              decoding="async"
              draggable="false"
            />
          </picture>
        </div>

        <div>
          <HeadingTag className="project-name">{project.title}</HeadingTag>
          {project.description && (
            <p className="project-summary">{project.description}</p>
          )}
          <div className="project-preview-tags">
            {project.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
});

ProjectItem.displayName = 'ProjectItem';

export default ProjectItem;
