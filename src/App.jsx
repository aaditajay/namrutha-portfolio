import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from '@studio-freight/lenis';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import CustomCursor from './components/CustomCursor';
import ProjectItem from './components/ProjectItem';
import ProjectModal from './components/ProjectModal';
import SplashScreen from './components/SplashScreen';
import Reveal from './components/Reveal';
import LiveClock from './components/LiveClock';
import { projects, experiences } from './data';
import './index.css';

const App = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSplashComplete = useCallback(() => setShowSplash(false), []);
  const handleSelectProject = useCallback((project) => setSelectedProject(project), []);
  const handleCloseModal = useCallback(() => setSelectedProject(null), []);

  const lenisRef = useRef(null);

  useEffect(() => {
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isCoarsePointer || prefersReducedMotion) {
      return undefined;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false
    });
    lenisRef.current = lenis;

    let rafId;
    const raf = (time) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const isScrollLocked = showSplash || Boolean(selectedProject) || isMobileMenuOpen;

  useEffect(() => {
    if (isScrollLocked) {
      lenisRef.current?.stop();
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      lenisRef.current?.start();
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [isScrollLocked]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-container">
        {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
        <CustomCursor />

        {/* Landing Nav */}
        <nav className="landing-nav">
          <img
            src="/Images/nlogo.webp"
            alt="Logo"
            className="nav-brand-logo"
            width="240"
            height="132"
            decoding="async"
          />

          <button
            type="button"
            className="mobile-menu-btn interactive"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="Open menu"
            data-cursor-text="MENU"
          >
            ☰
          </button>

          <div className="nav-links">
            <a href="#hero">Home</a>
            <a href="#about">About</a>
            <a href="#work">Works</a>
            <a href="#contact">Contact</a>
          </div>
          <a
            href="https://drive.google.com/file/d/1ci3hFd0ctlU21gvIZJyaOynOsgLgdbjk/view?usp=sharing"
            target="_blank"
            rel="noreferrer"
            className="nav-resume interactive"
          >
            Resume &rarr;
          </a>
        </nav>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              className="mobile-nav-overlay"
              data-lenis-prevent
              initial={{ opacity: 0, y: -24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <button
                type="button"
                className="project-modal-close interactive"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
                style={{ top: '2rem', right: '2rem' }}
              >
                &times;
              </button>
              <a href="#hero" onClick={() => setIsMobileMenuOpen(false)}>Home</a>
              <a href="#about" onClick={() => setIsMobileMenuOpen(false)}>About</a>
              <a href="#work" onClick={() => setIsMobileMenuOpen(false)}>Works</a>
              <a href="#contact" onClick={() => setIsMobileMenuOpen(false)}>Contact</a>
              <a
                href="https://drive.google.com/file/d/1ci3hFd0ctlU21gvIZJyaOynOsgLgdbjk/view?usp=sharing"
                target="_blank"
                rel="noreferrer"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Resume
              </a>
            </motion.div>
          )}
        </AnimatePresence>

        <main>
          {/* HERO SECTION */}
          <section
            id="hero"
            className="hero-section interactive"
            data-cursor-text="Ai/MI Engineer | Data Analyst | Creative Brainer"
          >
            <picture>
              <source
                type="image/avif"
                srcSet="/Images/landing-mobile.avif 800w, /Images/landing.avif 1600w"
                sizes="100vw"
              />
              <source
                type="image/webp"
                srcSet="/Images/landing-mobile.webp 800w, /Images/landing.webp 1600w"
                sizes="100vw"
              />
              <img
                src="/Images/landing.webp"
                alt=""
                aria-hidden="true"
                className="hero-bg-image"
                width="1600"
                height="874"
                fetchPriority="high"
                decoding="sync"
              />
            </picture>
            <div className="hero-overlay-text">
              <div className="hero-name-left hero-enter">Namrutha</div>
              <div className="hero-name-right hero-enter">Bhasi</div>
            </div>
          </section>

          {/* ABOUT SECTION */}
          <section id="about" className="about-section">
            <img
              src="/Images/nlogo.webp"
              alt="Logo"
              className="about-header-logo"
              width="240"
              height="132"
              loading="lazy"
              decoding="async"
            />

            <div className="container about-rows">
              {/* ROW 1 */}
              <div className="about-layout">
                <div className="about-content">
                  <Reveal as="h2" className="section-title">About</Reveal>
                  <Reveal as="p" delay={60}>
                    I've always been curious about how things work.
                  </Reveal>
                  <Reveal as="p" delay={120}>
                    Not just how they're built, but why they matter and what they could become.
                  </Reveal>
                  <Reveal as="p" className="green-text" delay={180}>
                    That curiosity found its way into technology.
                  </Reveal>
                </div>

                <Reveal className="about-image-col">
                  <picture>
                    <source
                      type="image/avif"
                      srcSet="/Images/red1-mobile.avif 480w, /Images/red1.avif 800w"
                      sizes="(max-width: 900px) 90vw, 400px"
                    />
                    <source
                      type="image/webp"
                      srcSet="/Images/red1-mobile.webp 480w, /Images/red1.webp 800w"
                      sizes="(max-width: 900px) 90vw, 400px"
                    />
                    <img
                      src="/Images/red1.webp"
                      alt="Namrutha"
                      width="800"
                      height="1000"
                      style={{ marginBottom: '1rem' }}
                      loading="lazy"
                      decoding="async"
                    />
                  </picture>
                  <div className="about-caption">
                    Somewhere Between AI, Data,<br />
                    And Curiosity, I Build Things<br />
                    That Matter.
                  </div>
                </Reveal>
              </div>

              {/* ROW 2 */}
              <div className="about-layout about-row-reverse">
                <Reveal className="about-image-col">
                  <picture>
                    <source
                      type="image/avif"
                      srcSet="/Images/brown1-mobile.avif 480w, /Images/brown1.avif 800w"
                      sizes="(max-width: 900px) 90vw, 400px"
                    />
                    <source
                      type="image/webp"
                      srcSet="/Images/brown1-mobile.webp 480w, /Images/brown1.webp 800w"
                      sizes="(max-width: 900px) 90vw, 400px"
                    />
                    <img
                      src="/Images/brown1.webp"
                      alt="Technology"
                      width="800"
                      height="1016"
                      style={{ marginBottom: '1rem' }}
                      loading="lazy"
                      decoding="async"
                    />
                  </picture>
                  <div className="about-caption">
                    I turn questions into ideas,<br />
                    ideas into systems, and<br />
                    systems into something real.
                  </div>
                </Reveal>

                <div className="about-content">
                  <Reveal as="p" delay={60}>
                    Building with AI, data, and code, exploring ideas, breaking things, fixing them, and learning along the way.
                  </Reveal>
                  <Reveal as="p" delay={120}>
                    But it's never just about technology.
                  </Reveal>
                  <Reveal as="p" className="green-text" delay={180}>
                    It's about people, ideas, and turning a blank page into something useful.
                  </Reveal>
                  <Reveal as="p" delay={220}>
                    Always curious. Always building.
                  </Reveal>
                </div>
              </div>
            </div>
          </section>

          {/* PROJECTS SECTION */}
          <section id="work" className="section projects-section">
            <div className="container works-header">
              <Reveal as="h2" className="works-title">Works</Reveal>
            </div>
            <div className="project-gallery container">
              {projects.map((project) => (
                <ProjectItem
                  key={project.id}
                  project={project}
                  onClick={handleSelectProject}
                />
              ))}
            </div>
          </section>

          {/* EXPERIENCE SECTION */}
          <section id="experience" className="section experience-section">
            <div className="container works-header">
              <Reveal as="h2" className="works-title">Experience</Reveal>
            </div>
            <div className="container experience-list">
              {experiences.map((exp) => (
                <Reveal key={exp.company} className="experience-card">
                  <div className="experience-company-col">
                    <img
                      src={exp.logo}
                      alt={exp.company}
                      className="experience-logo"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="experience-roles-col">
                    {exp.roles.map((role) => (
                      <div key={role.title} className="experience-role-item">
                        <div className="experience-role-header">
                          <h3 className="experience-role-title">{role.title}</h3>
                          <span className="experience-role-date">{role.date}</span>
                        </div>
                        <p className="experience-desc">{role.description}</p>
                        <div className="experience-tags">
                          {role.tags.map((tag) => (
                            <span key={tag}>{tag}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          {/* CONTACT SECTION */}
          <section id="contact" className="section contact-section">
            <div className="contact-top-row">
              <div className="contact-col">
                <a href="https://www.linkedin.com/in/namruthabhasi/" target="_blank" rel="noreferrer" className="interactive">Linkedin</a>
                <a href="https://github.com/namruthabhasi" target="_blank" rel="noreferrer" className="interactive">GitHub</a>
                <a href="#" className="interactive">Instagram</a>
              </div>

              <div className="contact-col">
                <span className="label">Email</span>
                <a href="mailto:namruthabhasi03@gmail.com" className="interactive">namruthabhasi03@gmail.com</a>
              </div>

              <div className="contact-col">
                <LiveClock />
                <span className="label">Currently available*</span>
              </div>

              <div className="contact-col">
                <span className="label">Namrutha Bhasi</span>
                <span className="label">©2026</span>
              </div>

              <div className="contact-col contact-quote">
                Curious by Nature.<br />
                Guided by Data.
              </div>
            </div>

            <div className="contact-bottom-row">
              <div className="reach-me-out-text">
                <span>REACH ME</span>
                <div className="out-wrapper">
                  <div className="o-mask interactive" data-cursor-text="CONTACT">
                    <picture>
                      <source srcSet="/Images/contact1.avif" type="image/avif" />
                      <source srcSet="/Images/contact1.webp" type="image/webp" />
                      <img
                        src="/Images/contact1.webp"
                        alt="Namrutha"
                        width="320"
                        height="320"
                        loading="lazy"
                        decoding="async"
                      />
                    </picture>
                  </div>
                  <span>UT</span>
                </div>
              </div>
            </div>
          </section>
        </main>

        <ProjectModal
          project={selectedProject}
          onClose={handleCloseModal}
        />
      </div>
    </MotionConfig>
  );
};

export default App;
