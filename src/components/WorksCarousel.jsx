import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProjectItem from './ProjectItem';

const INITIAL_DESKTOP_INDEX = 1; // Starts with [PMIS down, PrecisionRAG UP, Viteai down]
const COPIES = 3; // [buffer set, active middle set, buffer set]

const WorksCarousel = ({ title = 'Works', projects, onSelectProject }) => {
  const count = projects.length;
  const extendedProjects = useMemo(
    () =>
      Array.from({ length: COPIES }, (_, copy) =>
        projects.map((project) => ({
          ...project,
          _key: `${copy}-${project.id}`,
          _isClone: copy !== 1
        }))
      ).flat(),
    [projects]
  );

  const trackRef = useRef(null);
  const slotRefs = useRef([]);
  const rafRef = useRef(null);
  const settleTimerRef = useRef(null);
  const isWrappingRef = useRef(false);
  const activeSlotRef = useRef(count + INITIAL_DESKTOP_INDEX);
  const dragState = useRef({ active: false, startX: 0, startScroll: 0, dragged: false });

  const [activeIndex, setActiveIndex] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth > 900 ? INITIAL_DESKTOP_INDEX : 0
  );

  const getMetrics = useCallback(() => {
    const track = trackRef.current;
    const firstSlot = slotRefs.current[0];
    if (!track || !firstSlot) return null;
    const cardWidth = firstSlot.offsetWidth;
    const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 40;
    const step = Math.max(cardWidth + gap, 1);
    const setSpan = step * count;
    return { track, cardWidth, gap, step, setSpan };
  }, [count]);

  const scrollToSlot = useCallback((slotIndex, behavior = 'smooth') => {
    const track = trackRef.current;
    const slot = slotRefs.current[slotIndex];
    if (!track || !slot) return;
    const targetLeft = slot.offsetLeft - (track.clientWidth - slot.offsetWidth) / 2;
    track.scrollTo({ left: targetLeft, behavior });
  }, []);

  const updateWavePositions = useCallback(() => {
    rafRef.current = null;
    const metrics = getMetrics();
    if (!metrics) return;

    const { track, step } = metrics;
    const trackRect = track.getBoundingClientRect();
    const viewportCenter = trackRect.left + trackRect.width / 2;
    const isMobile = window.innerWidth <= 900;
    const maxDrop = isMobile ? 28 : 76;

    let closestSlot = 0;
    let closestDist = Infinity;

    for (let i = 0; i < slotRefs.current.length; i += 1) {
      const slot = slotRefs.current[i];
      if (!slot) continue;

      const rect = slot.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const absDist = Math.abs(cardCenter - viewportCenter);

      if (absDist < closestDist) {
        closestDist = absDist;
        closestSlot = i;
      }

      const normalized = Math.min(absDist / step, 1);
      const ease = 0.5 - 0.5 * Math.cos(normalized * Math.PI);
      const translateY = ease * maxDrop;
      const scale = 1 - ease * (isMobile ? 0.03 : 0.02);

      slot.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      slot.style.opacity = `${(1 - ease * (isMobile ? 0.14 : 0.04)).toFixed(3)}`;
    }

    activeSlotRef.current = closestSlot;
    const logicalIdx = ((closestSlot % count) + count) % count;
    setActiveIndex((prev) => (prev === logicalIdx ? prev : logicalIdx));
  }, [count, getMetrics]);

  // Silently shift scrollLeft by +/- setSpan to stay inside the middle copy
  const normalizeLoopPosition = useCallback(() => {
    if (isWrappingRef.current) return;
    const metrics = getMetrics();
    if (!metrics) return;
    const { track, setSpan } = metrics;

    const currentSlot = activeSlotRef.current;
    let shift;
    if (currentSlot < count) {
      shift = setSpan;
    } else if (currentSlot >= count * 2) {
      shift = -setSpan;
    } else {
      return;
    }

    isWrappingRef.current = true;
    const prevSnap = track.style.scrollSnapType;
    track.style.scrollSnapType = 'none';
    track.scrollLeft += shift;
    activeSlotRef.current += shift > 0 ? count : -count;
    updateWavePositions();

    requestAnimationFrame(() => {
      track.style.scrollSnapType = prevSnap;
      isWrappingRef.current = false;
    });
  }, [count, getMetrics, updateWavePositions]);

  const handleScroll = useCallback(() => {
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(updateWavePositions);
    }

    // Wrap immediately only if approaching the outer edge during a fast fling
    const currentSlot = activeSlotRef.current;
    if (currentSlot <= 1 || currentSlot >= count * COPIES - 2) {
      normalizeLoopPosition();
      return;
    }

    // Otherwise wrap silently once scrolling settles (preserves smooth momentum)
    clearTimeout(settleTimerRef.current);
    settleTimerRef.current = setTimeout(normalizeLoopPosition, 120);
  }, [count, normalizeLoopPosition, updateWavePositions]);

  const goByDelta = useCallback(
    (delta) => {
      scrollToSlot(activeSlotRef.current + delta, 'smooth');
    },
    [scrollToSlot]
  );

  const goToLogicalIndex = useCallback(
    (targetLogical) => {
      const currentSlot = activeSlotRef.current;
      const currentLogical = ((currentSlot % count) + count) % count;
      let diff = targetLogical - currentLogical;
      if (diff > count / 2) diff -= count;
      if (diff < -count / 2) diff += count;
      scrollToSlot(currentSlot + diff, 'smooth');
    },
    [count, scrollToSlot]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const initialLogical = window.innerWidth > 900 ? Math.min(INITIAL_DESKTOP_INDEX, count - 1) : 0;
    const initialSlot = count + initialLogical;

    const initRaf = requestAnimationFrame(() => {
      scrollToSlot(initialSlot, 'auto');
      activeSlotRef.current = initialSlot;
      updateWavePositions();
    });

    const handleResize = () => {
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(updateWavePositions);
      }
    };

    track.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      cancelAnimationFrame(initRaf);
      clearTimeout(settleTimerRef.current);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      track.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, [count, handleScroll, scrollToSlot, updateWavePositions]);

  // Desktop mouse drag-to-scroll
  const handlePointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      startScroll: track.scrollLeft,
      dragged: false
    };
    track.classList.add('is-dragging');
  };

  const handlePointerMove = (e) => {
    if (!dragState.current.active) return;
    const track = trackRef.current;
    if (!track) return;
    const delta = e.clientX - dragState.current.startX;
    if (Math.abs(delta) > 6) {
      dragState.current.dragged = true;
    }
    track.scrollLeft = dragState.current.startScroll - delta;
  };

  const endDrag = () => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    trackRef.current?.classList.remove('is-dragging');
  };

  const handleCardSelect = useCallback(
    (project) => {
      if (dragState.current.dragged) {
        dragState.current.dragged = false;
        return;
      }
      onSelectProject(project);
    },
    [onSelectProject]
  );

  return (
    <div className="works-carousel-wrapper">
      <div className="container works-header works-header-row">
        <h2 id="works-heading" className="works-title">{title}</h2>

        <div className="works-controls" role="group" aria-label="Project carousel controls">
          <button
            type="button"
            className="works-arrow-btn interactive"
            onClick={() => goByDelta(-1)}
            aria-label="Previous project"
            data-cursor-text="PREV"
          >
            <ChevronLeft size={20} strokeWidth={2} />
          </button>
          <button
            type="button"
            className="works-arrow-btn interactive"
            onClick={() => goByDelta(1)}
            aria-label="Next project"
            data-cursor-text="NEXT"
          >
            <ChevronRight size={20} strokeWidth={2} />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="works-carousel-track"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onPointerCancel={endDrag}
      >
        {extendedProjects.map((project, idx) => (
          <div
            key={project._key}
            ref={(el) => {
              slotRefs.current[idx] = el;
            }}
            className="works-carousel-slot"
            aria-hidden={project._isClone ? 'true' : undefined}
            inert={project._isClone ? true : undefined}
          >
            <ProjectItem
              project={project}
              onClick={handleCardSelect}
              isClone={project._isClone}
            />
          </div>
        ))}
      </div>

      <div className="works-dots" role="group" aria-label="Select project">
        {projects.map((project, idx) => (
          <button
            key={project.id}
            type="button"
            aria-current={idx === activeIndex ? 'true' : undefined}
            aria-label={`View ${project.title}`}
            className={`works-dot ${idx === activeIndex ? 'is-active' : ''}`}
            onClick={() => goToLogicalIndex(idx)}
          />
        ))}
      </div>
    </div>
  );
};

export default WorksCarousel;
