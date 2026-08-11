import React, { useEffect, useState } from 'react';
import Lenis from '@studio-freight/lenis';
import { motion, AnimatePresence } from 'framer-motion';
import CustomCursor from './components/CustomCursor';
import ProjectItem from './components/ProjectItem';
import ProjectModal from './components/ProjectModal';
import SplashScreen from './components/SplashScreen';
import { projects, experiences } from './data';
import './index.css';

const App = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [currentTime, setCurrentTime] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const timer = setInterval(updateTime, 60000);
    return () => clearInterval(timer);
  }, []);

  const lenisRef = React.useRef(null);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.8,
      easing: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      smooth: true
    });
    lenisRef.current = lenis;

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => lenis.destroy();
  }, []);

  useEffect(() => {
    if (showSplash) {
      lenisRef.current?.stop();
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      lenisRef.current?.start();
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
  }, [showSplash]);
  
  const fadeUp = {
    hidden: { opacity: 0, y: 50 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 1.2, ease: [0.16, 1, 0.3, 1] } 
    }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  return (
    <div className="app-container">
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      <CustomCursor />
      
      {/* Landing Nav */}
      <nav className="landing-nav">
        <img src="/Images/nlogo.png" alt="Logo" className="nav-brand-logo" />
        
        <button 
          className="mobile-menu-btn interactive" 
          onClick={() => setIsMobileMenuOpen(true)}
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
        <a href="https://drive.google.com/file/d/1ci3hFd0ctlU21gvIZJyaOynOsgLgdbjk/view?usp=sharing" target="_blank" rel="noreferrer" className="nav-resume interactive">Resume &rarr;</a>
      </nav>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            className="mobile-nav-overlay"
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
          >
            <button 
              className="project-modal-close interactive" 
              onClick={() => setIsMobileMenuOpen(false)}
              style={{ top: '2rem', right: '2rem' }}
            >
              &times;
            </button>
            <a href="#hero" onClick={() => setIsMobileMenuOpen(false)}>Home</a>
            <a href="#about" onClick={() => setIsMobileMenuOpen(false)}>About</a>
            <a href="#work" onClick={() => setIsMobileMenuOpen(false)}>Works</a>
            <a href="#contact" onClick={() => setIsMobileMenuOpen(false)}>Contact</a>
            <a href="https://drive.google.com/file/d/1ci3hFd0ctlU21gvIZJyaOynOsgLgdbjk/view?usp=sharing" target="_blank" rel="noreferrer" onClick={() => setIsMobileMenuOpen(false)}>Resume</a>
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        {/* HERO SECTION */}
        <section id="hero" className="hero-section interactive" data-cursor-text="Ai/MI Engineer | Data Analyst | Creative Brainer">
          <div className="hero-overlay-text">
            <motion.div 
              className="hero-name-left"
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            >
              Namrutha
            </motion.div>

            <motion.div 
              className="hero-name-right"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            >
              Bhasi
            </motion.div>
          </div>
        </section>

        {/* ABOUT SECTION */}
        <section id="about" className="about-section">
          <img src="/Images/nlogo.png" alt="Logo" className="about-header-logo" loading="lazy" />
          
          <div className="container about-rows">
            {/* ROW 1 */}
            <div className="about-layout">
              <motion.div 
                className="about-content"
                initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer}
              >
                <motion.h2 className="section-title" variants={fadeUp}>About</motion.h2>
                
                <motion.p variants={fadeUp}>
                  I've always been curious about how things work.
                </motion.p>

                <motion.p variants={fadeUp}>
                  Not just how they're built, but why they matter and what they could become.
                </motion.p>

                <motion.p className="green-text" variants={fadeUp}>
                  That curiosity found its way into technology.
                </motion.p>
              </motion.div>
              
              <motion.div 
                className="about-image-col"
                initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp}
              >
                <img src="/Images/red1.jpeg" alt="Namrutha" style={{ marginBottom: '1rem' }} loading="lazy" />
                <div className="about-caption">
                  Somewhere Between AI, Data,<br/>
                  And Curiosity, I Build Things<br/>
                  That Matter.
                </div>
              </motion.div>
            </div>

            {/* ROW 2 */}
            <div className="about-layout about-row-reverse">
              <motion.div 
                className="about-image-col"
                initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={fadeUp}
              >
                <img src="/Images/brown1.png" alt="Technology" style={{ marginBottom: '1rem' }} loading="lazy" />
                <div className="about-caption">
                  I turn questions into ideas,<br/>
                  ideas into systems, and<br/>
                  systems into something real.
                </div>
              </motion.div>

              <motion.div 
                className="about-content"
                initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer}
              >
                <motion.p variants={fadeUp}>
                  Building with AI, data, and code, exploring ideas, breaking things, fixing them, and learning along the way.
                </motion.p>

                <motion.p variants={fadeUp}>
                  But it's never just about technology.
                </motion.p>
                
                <motion.p className="green-text" variants={fadeUp}>
                  It's about people, ideas, and turning a blank page into something useful.
                </motion.p>

                <motion.p variants={fadeUp}>
                  Always curious. Always building.
                </motion.p>
              </motion.div>
            </div>

          </div>
        </section>

        {/* PROJECTS SECTION */}
        <section id="work" className="section projects-section">
           <div className="container works-header">
              <motion.h2 
                className="works-title"
                initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              >
                Works
              </motion.h2>
           </div>
           <div className="project-gallery container">
            {projects.map((project, index) => (
              <ProjectItem 
                key={index} 
                index={index}
                project={project}
                onClick={setSelectedProject}
              />
            ))}
          </div>
        </section>

        {/* EXPERIENCE SECTION */}
        <section id="experience" className="section experience-section">
          <div className="container works-header">
            <motion.h2 
              className="works-title"
              initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            >
              Experience
            </motion.h2>
          </div>
          <div className="container experience-list">
            {experiences.map((exp, index) => (
              <motion.div 
                key={index} 
                className="experience-card"
                initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-50px" }} variants={fadeUp}
              >
                <div className="experience-company-col">
                  <img src={exp.logo} alt={exp.company} className="experience-logo" loading="lazy" />
                </div>
                <div className="experience-roles-col">
                  {exp.roles.map((role, rIndex) => (
                    <div key={rIndex} className="experience-role-item">
                      <div className="experience-role-header">
                        <h3 className="experience-role-title">{role.title}</h3>
                        <span className="experience-role-date">{role.date}</span>
                      </div>
                      <p className="experience-desc">{role.description}</p>
                      <div className="experience-tags">
                        {role.tags.map((tag, tIndex) => (
                          <span key={tIndex}>{tag}</span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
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
              <span className="label">{currentTime}</span>
              <span className="label">Currently available*</span>
            </div>

            <div className="contact-col">
              <span className="label">Namrutha Bhasi</span>
              <span className="label">©2026</span>
            </div>

            <div className="contact-col contact-quote">
              Curious by Nature.<br/>
              Guided by Data.
            </div>
          </div>

          <div className="contact-bottom-row">
            <div className="reach-me-out-text">
              <span>REACH ME</span>
              <div className="out-wrapper">
                <div className="o-mask interactive" data-cursor-text="CONTACT">
                  <img src="/Images/contact1.png" alt="Namrutha" loading="lazy" />
                </div>
                <span>UT</span>
              </div>
            </div>
          </div>
        </section>

      </main>

      <ProjectModal 
        project={selectedProject} 
        onClose={() => setSelectedProject(null)} 
      />
    </div>
  );
};

export default App;
