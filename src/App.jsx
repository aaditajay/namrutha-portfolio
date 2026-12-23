import { Fragment, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import Lenis from '@studio-freight/lenis';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import CustomCursor from './components/CustomCursor';
import WorksCarousel from './components/WorksCarousel';
import ProjectModal from './components/ProjectModal';
import SplashScreen from './components/SplashScreen';
import Reveal from './components/Reveal';
import LiveClock from './components/LiveClock';
import { fetchRemoteContent, loadContent, saveContent, resetContent } from './contentStore';
import {
  BarChart3,
  BookOpen,
  Code2,
  FileText,
  FlaskConical,
  GitBranch,
  Layers,
  MessageSquare,
  Palette,
  PenTool,
  Send,
  Video
} from 'lucide-react';
import './index.css';

const AdminDashboard = lazy(() => import('./components/AdminDashboard'));

const toolIcons = {
  Notion: FileText,
  Figma: PenTool,
  Canva: Palette,
  Slack: MessageSquare,
  'Google Workspace': Layers,
  GitHub: GitBranch,
  'VS Code': Code2,
  'Google Colab': FlaskConical,
  Discord: MessageSquare,
  Zoom: Video,
  Postman: Send,
  Jupyter: BookOpen,
  default: BarChart3
};

const isAdminRoute = () => {
  if (typeof window === 'undefined') return false;
  return window.location.hash === '#admin' || window.location.pathname === '/admin';
};

const MultilineText = ({ text }) => {
  const lines = String(text ?? '').split('\n');
  return lines.map((line, idx) => (
    <Fragment key={idx}>
      {line}
      {idx < lines.length - 1 && <br />}
    </Fragment>
  ));
};

const App = () => {
  const [adminMode, setAdminMode] = useState(isAdminRoute);
  const [content, setContent] = useState(loadContent);
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);
  const [syncSource, setSyncSource] = useState('local');
  const [showSplash, setShowSplash] = useState(() => {
    if (isAdminRoute()) return false;
    try {
      return window.sessionStorage.getItem('nams_splash_seen') !== '1';
    } catch {
      return true;
    }
  });
  const [selectedProject, setSelectedProject] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleSplashComplete = useCallback(() => setShowSplash(false), []);
  const handleSelectProject = useCallback((project) => setSelectedProject(project), []);
  const handleCloseModal = useCallback(() => setSelectedProject(null), []);

  useEffect(() => {
    let active = true;
    fetchRemoteContent().then(({ content: remote, source, updatedAt }) => {
      if (!active) return;
      setContent(remote);
      setSyncSource(source);
      if (updatedAt) setLastUpdatedAt(updatedAt);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveContent = useCallback(async (nextContent) => {
    setContent(nextContent);
    const result = await saveContent(nextContent);
    if (result.updatedAt) setLastUpdatedAt(result.updatedAt);
    setSyncSource(result.source);
    return result;
  }, []);

  const handleResetContent = useCallback(async () => {
    const result = await resetContent();
    setContent(result.content);
    if (result.updatedAt) setLastUpdatedAt(result.updatedAt);
    setSyncSource(result.source);
    return result;
  }, []);

  const handleExitAdmin = useCallback(() => {
    if (window.location.pathname === '/admin') {
      window.history.pushState({}, '', '/');
    } else if (window.location.hash === '#admin') {
      window.history.pushState({}, '', window.location.pathname + window.location.search);
    }
    setAdminMode(false);
    setShowSplash(false);
  }, []);

  useEffect(() => {
    const syncRoute = () => setAdminMode(isAdminRoute());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  useEffect(() => {
    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta) {
      robotsMeta.setAttribute(
        'content',
        adminMode ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'
      );
    }
    if (adminMode) {
      document.title = 'Admin | Namrutha Bhasi';
    } else if (content?.meta?.pageTitle) {
      document.title = content.meta.pageTitle;
    }
  }, [adminMode, content?.meta?.pageTitle]);

  const lenisRef = useRef(null);

  useEffect(() => {
    if (adminMode) return undefined;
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
  }, [adminMode]);

  const isScrollLocked = !adminMode && (showSplash || Boolean(selectedProject) || isMobileMenuOpen);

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

  if (adminMode) {
    return (
      <Suspense fallback={<div style={{ minHeight: '100vh', background: '#171311' }} />}>
        <AdminDashboard
          content={content}
          lastUpdatedAt={lastUpdatedAt}
          syncSource={syncSource}
          onSave={handleSaveContent}
          onReset={handleResetContent}
          onExit={handleExitAdmin}
        />
      </Suspense>
    );
  }

  const {
    settings,
    nav,
    hero,
    about,
    rolesSection,
    worksSection,
    experienceSection,
    toolsSection,
    contact
  } = content;

  const hasValidUrl = (url) => Boolean(url && url.trim() && url.trim() !== '#');

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-container">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
        <CustomCursor />

        {/* Landing Nav */}
        <header>
          <nav className="landing-nav" aria-label="Primary navigation">
            <a href="#hero" aria-label={`${hero.firstName} ${hero.lastName} — Home`}>
              <img
                src="/Images/nlogo.webp"
                alt=""
                className="nav-brand-logo"
                width="240"
                height="132"
                decoding="async"
              />
            </a>

            <button
              type="button"
              className="mobile-menu-btn interactive"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={isMobileMenuOpen}
              data-cursor-text="MENU"
            >
              ☰
            </button>

            <div className="nav-links">
              <a href="#hero">{nav.home}</a>
              <a href="#about">{nav.about}</a>
              <a href="#work">{nav.works}</a>
              <a href="#experience">{nav.experience || 'Experience'}</a>
              {settings.showTools && <a href="#tools">{nav.tools}</a>}
              <a href="#contact">{nav.contact}</a>
            </div>
            <a
              href={nav.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-resume interactive"
            >
              {nav.resumeLabel}
            </a>
          </nav>
        </header>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.nav
              className="mobile-nav-overlay"
              aria-label="Mobile navigation"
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
              <a href="#hero" onClick={() => setIsMobileMenuOpen(false)}>{nav.home}</a>
              <a href="#about" onClick={() => setIsMobileMenuOpen(false)}>{nav.about}</a>
              <a href="#work" onClick={() => setIsMobileMenuOpen(false)}>{nav.works}</a>
              <a href="#experience" onClick={() => setIsMobileMenuOpen(false)}>{nav.experience || 'Experience'}</a>
              {settings.showTools && (
                <a href="#tools" onClick={() => setIsMobileMenuOpen(false)}>{nav.tools}</a>
              )}
              <a href="#contact" onClick={() => setIsMobileMenuOpen(false)}>{nav.contact}</a>
              <a
                href={nav.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {nav.resumeMenuLabel}
              </a>
            </motion.nav>
          )}
        </AnimatePresence>

        <main id="main-content">
          {/* HERO SECTION */}
          <section
            id="hero"
            className="hero-section interactive"
            aria-labelledby="hero-heading"
            data-cursor-text={hero.cursorText}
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
                alt="Portrait of Namrutha Bhasi standing beside a wooden doorway and garden fence"
                className="hero-bg-image"
                width="1600"
                height="874"
                fetchPriority="high"
                decoding="sync"
              />
            </picture>
            <h1 id="hero-heading" className="hero-overlay-text hero-h1">
              <span className="hero-name-left hero-enter">{hero.firstName}</span>
              <span className="sr-only"> </span>
              <span className="hero-name-right hero-enter">{hero.lastName}</span>
            </h1>
            <p className="sr-only">
              AI/ML Engineer, Data Analyst, and Generative AI builder specializing in predictive maintenance, retrieval-augmented generation, and computer vision.
            </p>
          </section>

          {/* ABOUT SECTION */}
          <section id="about" className="about-section" aria-labelledby="about-heading">
            <img
              src="/Images/nlogo.webp"
              alt=""
              aria-hidden="true"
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
                  <Reveal as="h2" id="about-heading" className="section-title">{about.title}</Reveal>
                  <Reveal as="p" delay={60}>{about.row1Paragraph1}</Reveal>
                  <Reveal as="p" delay={120}>{about.row1Paragraph2}</Reveal>
                  <Reveal as="p" className="green-text" delay={180}>{about.row1Highlight}</Reveal>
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
                      alt={`Portrait of ${hero.firstName} ${hero.lastName} outdoors in a red dress`}
                      width="800"
                      height="1000"
                      style={{ marginBottom: '1rem' }}
                      loading="lazy"
                      decoding="async"
                    />
                  </picture>
                  <div className="about-caption">
                    <MultilineText text={about.row1Caption} />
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
                      alt={`Portrait of ${hero.firstName} ${hero.lastName} smiling beneath warm string lights`}
                      width="800"
                      height="1016"
                      style={{ marginBottom: '1rem' }}
                      loading="lazy"
                      decoding="async"
                    />
                  </picture>
                  <div className="about-caption">
                    <MultilineText text={about.row2Caption} />
                  </div>
                </Reveal>

                <div className="about-content">
                  <Reveal as="p" delay={60}>{about.row2Paragraph1}</Reveal>
                  <Reveal as="p" delay={120}>{about.row2Paragraph2}</Reveal>
                  <Reveal as="p" className="green-text" delay={180}>{about.row2Highlight}</Reveal>
                  <Reveal as="p" delay={220}>{about.row2Paragraph3}</Reveal>
                </div>
              </div>
            </div>
          </section>

          {/* ROLES / WHO I AM SECTION (Toggleable via CMS) */}
          {settings.showWhatIDo && (
            <section id="roles" className="section roles-section" aria-labelledby="roles-heading">
              <div className="container">
                <div className="roles-header">
                  <Reveal as="h2" id="roles-heading" className="works-title">{rolesSection.title}</Reveal>
                  <Reveal as="p" className="roles-intro" delay={60}>{rolesSection.intro}</Reveal>
                </div>

                <div className="roles-grid">
                  {rolesSection.items.map((role, idx) => (
                    <Reveal key={`${role.id}-${idx}`} className="role-card" delay={idx * 60}>
                      <div className="role-card-top">
                        <span className="role-number">{role.id}</span>
                        {rolesSection.placeholderBadge && (
                          <span className="role-placeholder-note">{rolesSection.placeholderBadge}</span>
                        )}
                      </div>
                      <h3 className="role-title">{role.title}</h3>
                      <p className="role-desc">{role.description}</p>
                      <div className="role-highlights">
                        {role.highlights.map((item, hIdx) => (
                          <span key={`${item}-${hIdx}`}>{item}</span>
                        ))}
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* PROJECTS SECTION */}
          <section id="work" className="section projects-section" aria-labelledby="works-heading">
            <WorksCarousel
              title={worksSection.title}
              projects={worksSection.items}
              onSelectProject={handleSelectProject}
            />
          </section>

          {/* EXPERIENCE SECTION */}
          <section id="experience" className="section experience-section" aria-labelledby="experience-heading">
            <div className="container works-header">
              <Reveal as="h2" id="experience-heading" className="works-title">{experienceSection.title}</Reveal>
            </div>
            <div className="container experience-list">
              {experienceSection.items.map((exp, eIdx) => (
                <Reveal key={`${exp.company}-${eIdx}`} className="experience-card">
                  <div className="experience-company-col">
                    <img
                      src={exp.logo}
                      alt={`${exp.company} logo`}
                      className="experience-logo"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="experience-roles-col">
                    {exp.roles.map((role, rIdx) => (
                      <div key={`${role.title}-${rIdx}`} className="experience-role-item">
                        <div className="experience-role-header">
                          <h3 className="experience-role-title">{role.title}</h3>
                          <span className="experience-role-date">{role.date}</span>
                        </div>
                        <p className="experience-desc">{role.description}</p>
                        <div className="experience-tags">
                          {role.tags.map((tag, tIdx) => (
                            <span key={`${tag}-${tIdx}`}>{tag}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </Reveal>
              ))}
            </div>
          </section>

          {/* TOOLS SECTION (Toggleable via CMS) */}
          {settings.showTools && (
            <section id="tools" className="section tools-section" aria-labelledby="tools-heading">
              <div className="container">
                <div className="tools-header">
                  <Reveal as="h2" id="tools-heading" className="works-title">{toolsSection.title}</Reveal>
                  <Reveal as="p" className="tools-intro" delay={60}>{toolsSection.intro}</Reveal>
                </div>

                <div className="tools-tile-grid">
                  {toolsSection.items.map((tool, idx) => {
                    const Icon = toolIcons[tool.name] || toolIcons.default;
                    return (
                      <Reveal key={`${tool.name}-${idx}`} className="tool-tile" delay={(idx % 4) * 45}>
                        <div className="tool-tile-icon-wrap" aria-hidden="true">
                          <Icon size={20} strokeWidth={1.8} />
                        </div>
                        <div className="tool-tile-text">
                          <span className="tool-tile-name">{tool.name}</span>
                          <span className="tool-tile-category">{tool.category}</span>
                        </div>
                      </Reveal>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </main>

        {/* CONTACT SECTION */}
        <footer id="contact" className="section contact-section" aria-label="Contact and footer">
          <div className="contact-top-row">
            <div className="contact-col">
              {hasValidUrl(contact.linkedinUrl) && (
                <a href={contact.linkedinUrl} target="_blank" rel="noopener noreferrer" className="interactive">{contact.linkedinLabel}</a>
              )}
              {hasValidUrl(contact.githubUrl) && (
                <a href={contact.githubUrl} target="_blank" rel="noopener noreferrer" className="interactive">{contact.githubLabel}</a>
              )}
              {hasValidUrl(contact.instagramUrl) && (
                <a href={contact.instagramUrl} target="_blank" rel="noopener noreferrer" className="interactive">{contact.instagramLabel}</a>
              )}
            </div>

            <div className="contact-col">
              <span className="label">{contact.emailLabel}</span>
              <a href={`mailto:${contact.email}`} className="interactive">{contact.email}</a>
            </div>

            <div className="contact-col">
              <LiveClock />
              <span className="label">{contact.availabilityText}</span>
            </div>

            <div className="contact-col">
              <span className="label">{contact.name}</span>
              <span className="label">{contact.copyright}</span>
            </div>

            <div className="contact-col contact-quote">
              <MultilineText text={contact.quote} />
            </div>
          </div>

          <div className="contact-bottom-row">
            <div className="reach-me-out-text">
              <span>{contact.reachLeft}</span>
              <div className="out-wrapper">
                <div className="o-mask interactive" data-cursor-text="CONTACT">
                  <picture>
                    <source srcSet="/Images/contact1.avif" type="image/avif" />
                    <source srcSet="/Images/contact1.webp" type="image/webp" />
                    <img
                      src="/Images/contact1.webp"
                      alt={`Portrait of ${hero.firstName} ${hero.lastName} wearing a sun hat`}
                      width="320"
                      height="320"
                      loading="lazy"
                      decoding="async"
                    />
                  </picture>
                </div>
                <span>{contact.reachRight}</span>
              </div>
            </div>
          </div>
        </footer>

        <ProjectModal
          project={selectedProject}
          onClose={handleCloseModal}
          labels={{
            liveDemoLabel: worksSection.liveDemoLabel,
            githubLabel: worksSection.githubLabel,
            keyFeaturesLabel: worksSection.keyFeaturesLabel,
            technologiesLabel: worksSection.technologiesLabel
          }}
        />
      </div>
    </MotionConfig>
  );
};

export default App;
