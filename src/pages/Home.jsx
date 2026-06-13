import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, X, ChevronRight, Menu } from 'lucide-react';
import { projects as staticProjects } from '../data/projects';
import { supabase } from '../supabaseClient';

export default function Home() {
  const [navOpen, setNavOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projects, setProjects] = useState([]);
  const [experiences, setExperiences] = useState([]);
  const [settings, setSettings] = useState({ cv_url: '', profile_picture_url: '' });

  useEffect(() => {
    const fetchData = async () => {
      const { data: pData } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
      if (pData && pData.length > 0) setProjects(pData);
      else setProjects(staticProjects);

      const { data: eData } = await supabase.from('experiences').select('*').order('created_at', { ascending: false });
      if (eData && eData.length > 0) setExperiences(eData);

      const { data: sData } = await supabase.from('settings').select('*').eq('id', 1).single();
      if (sData) setSettings(sData);
    };
    fetchData();
  }, []);

  const getEmbedUrl = (url) => {
    if (!url) return null;
    let videoId = '';
    try {
      if (url.includes('youtube.com/watch')) {
        const urlObj = new URL(url);
        videoId = urlObj.searchParams.get('v');
      } else if (url.includes('youtu.be/')) {
        videoId = url.split('youtu.be/')[1].split('?')[0];
      } else if (url.includes('youtube.com/embed/')) {
        return url;
      }
      if (videoId) return `https://www.youtube.com/embed/${videoId}`;
    } catch (e) {
      console.warn("Invalid YouTube URL", url);
    }
    return url;
  };

  const normalizedProjects = projects.map(p => {
    const mediaList = [];
    if (p.media1_url) mediaList.push(p.media1_url);
    if (p.media2_url) mediaList.push(p.media2_url);
    if (p.media3_url) mediaList.push(p.media3_url);
    if (p.media4_url) mediaList.push(p.media4_url);
    
    if (mediaList.length === 0) {
      if (p.image_url || p.imageUrl) mediaList.push(p.image_url || p.imageUrl);
      if (p.video_url || p.videoUrl) mediaList.push(p.video_url || p.videoUrl);
    }

    const rawYtUrl = p.youtubeEmbedUrl || p.youtube_embed_url;

    return {
      ...p,
      mediaList,
      youtubeEmbedUrl: getEmbedUrl(rawYtUrl)
    };
  });

  const saeProjects = normalizedProjects.filter(p => p.type === 'SAE' || !p.type);
  const tpProjects = normalizedProjects.filter(p => p.type === 'TP');

  const toggleNav = () => setNavOpen(!navOpen);
  const closeNav = () => setNavOpen(false);

  const scrollToSection = (e, id) => {
    e.preventDefault();
    closeNav();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const openModal = (project) => setSelectedProject(project);
  const closeModal = () => setSelectedProject(null);

  const fadeInUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  return (
    <>
      {/* NAV TOGGLE */}
      <div className={`nav-toggle ${navOpen ? 'open' : ''}`} onClick={toggleNav}>
        <span></span>
        <span></span>
        <span></span>
      </div>

      <nav className={`nav-menu ${navOpen ? 'open' : ''}`}>
        <div className="nav-label">NAVIGATION</div>
        <a href="#hero" onClick={(e) => scrollToSection(e, 'hero')}>Accueil</a>
        <a href="#about" onClick={(e) => scrollToSection(e, 'about')}>À propos</a>
        <a href="#skills" onClick={(e) => scrollToSection(e, 'skills')}>Compétences</a>
        <a href="#hobbies" onClick={(e) => scrollToSection(e, 'hobbies')}>Intérêts</a>
        <a href="#sae" onClick={(e) => scrollToSection(e, 'sae')}>Les SAÉ</a>
        <a href="#tp" onClick={(e) => scrollToSection(e, 'tp')}>Les TP</a>
        <a href="#experiences" onClick={(e) => scrollToSection(e, 'experiences')}>Parcours</a>
        <a href="#cv" onClick={(e) => scrollToSection(e, 'cv')}>Mon CV</a>
        <a href="#contact" onClick={(e) => scrollToSection(e, 'contact')}>Contact</a>
      </nav>

      {/* ═══ HERO ═══ */}
      <section id="hero">
        <div className="hero-bg"></div>
        <div className="hero-notice">PORTFOLIO V2 · 2026</div>
        <motion.div 
          className="hero-content"
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
        >
          <motion.div variants={fadeInUp} className="hero-promo">
            BUT GEII · IUT SÉNART-FONTAINEBLEAU
          </motion.div>
          <motion.h1 variants={fadeInUp} className="hero-name" style={{ whiteSpace: 'pre-wrap' }}>
            {settings?.hero_title || "Lévi-lucas\nMbemba"}
          </motion.h1>
          <motion.h2 variants={fadeInUp} className="hero-subtitle">
            {settings?.hero_subtitle || "Génie Électrique & Info Indus."}
          </motion.h2>
          <motion.p variants={fadeInUp} className="hero-formation" style={{ whiteSpace: 'pre-wrap' }}>
            {settings?.hero_description || "Ce portfolio présente mes projets, mes compétences et mon évolution au cours de ma formation avec une toute nouvelle interface dynamique."}
          </motion.p>
        </motion.div>
        <div className="hero-scroll">SCROLL</div>
      </section>

      {/* ═══ ABOUT ═══ */}
      <motion.section 
        id="about" 
        className="section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={staggerContainer}
      >
        <motion.div variants={fadeInUp} className="section-label">00 — À PROPOS</motion.div>
        <motion.h2 variants={fadeInUp} className="big-title">Mon Profil</motion.h2>

        <div style={{ display: 'flex', gap: '48px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 500px' }}>
            <motion.p variants={fadeInUp} className="about-intro" style={{ marginBottom: '40px', whiteSpace: 'pre-wrap' }}>
              {settings?.about_text || "Je suis un étudiant passionné par les systèmes embarqués, l'IoT et la programmation. J'aime concevoir des solutions élégantes pour des problèmes complexes."}
            </motion.p>

            <motion.div variants={fadeInUp} className="stats-row" style={{ marginTop: 0 }}>
              <div className="stat-box">
                <span className="stat-num">{settings?.stat1_number || "03"}</span>
                <span className="stat-txt">{settings?.stat1_label || "Années de formation"}</span>
              </div>
              <div className="stat-box">
                <span className="stat-num">{settings?.stat2_number || "12+"}</span>
                <span className="stat-txt">{settings?.stat2_label || "Projets réalisés"}</span>
              </div>
              <div className="stat-box">
                <span className="stat-num">{settings?.stat3_number || "100%"}</span>
                <span className="stat-txt">{settings?.stat3_label || "Passion"}</span>
              </div>
            </motion.div>
          </div>
          
          <motion.div variants={fadeInUp} style={{ flex: '1 1 300px', display: 'flex', justifyContent: 'center' }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '350px' }}>
              <div style={{ position: 'absolute', inset: '-10px', background: 'var(--accent)', borderRadius: '30px', filter: 'blur(20px)', opacity: 0.4 }}></div>
              <img src={settings?.profile_picture_url || "/profile.png"} alt="Lévi-lucas Mbemba" style={{ position: 'relative', width: '100%', borderRadius: '24px', border: '1px solid var(--border-glass)' }} />
            </div>
          </motion.div>
        </div>
      </motion.section>


      {/* ═══ COMPÉTENCES ═══ */}
      <motion.section 
        id="skills" 
        className="section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={staggerContainer}
      >
        <motion.div variants={fadeInUp} className="section-label">COMPÉTENCES GEII</motion.div>
        <motion.h2 variants={fadeInUp} className="big-title">Savoir-Faire</motion.h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px', marginTop: '40px' }}>
          <motion.div variants={fadeInUp} style={{ background: 'var(--bg-card)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-glass)', borderTop: '4px solid var(--accent)' }}>
            <h3 style={{ fontSize: '24px', marginBottom: '16px' }}>Concevoir</h3>
            <p style={{ color: 'var(--text-muted)', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
              {settings?.skills_concevoir || "Développement et conception de systèmes électroniques et informatiques..."}
            </p>
          </motion.div>
          
          <motion.div variants={fadeInUp} style={{ background: 'var(--bg-card)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-glass)', borderTop: '4px solid var(--accent)' }}>
            <h3 style={{ fontSize: '24px', marginBottom: '16px' }}>Vérifier</h3>
            <p style={{ color: 'var(--text-muted)', whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
              {settings?.skills_verifier || "Tests, mesures et validation de systèmes embarqués et automatismes..."}
            </p>
          </motion.div>
        </div>
      </motion.section>

      {/* ═══ HOBBIES ═══ */}
      <motion.section 
        id="hobbies" 
        className="section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={staggerContainer}
      >
        <motion.div variants={fadeInUp} className="section-label">PASSIONS</motion.div>
        <motion.h2 variants={fadeInUp} className="big-title">Centres d'Intérêt</motion.h2>
        
        <motion.div variants={fadeInUp} style={{ marginTop: '40px', background: 'var(--bg-card)', padding: '32px', borderRadius: '16px', border: '1px solid var(--border-glass)' }}>
          <p style={{ color: 'var(--text-muted)', whiteSpace: 'pre-wrap', lineHeight: '1.8', fontSize: '18px' }}>
            {settings?.hobbies_text || "Le développement de jeux vidéos, la modélisation 3D et le sport."}
          </p>
        </motion.div>
      </motion.section>

      {/* ═══ SAÉ ═══ */}
      <motion.section 
        id="sae" 
        className="section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={staggerContainer}
      >
        <motion.div variants={fadeInUp} className="section-label">01 — LES SAÉ</motion.div>
        <motion.h2 variants={fadeInUp} className="big-title">Projets d'Apprentissage</motion.h2>
        
        <motion.div variants={fadeInUp} className="sae-grid">
          {saeProjects.map((project, i) => (
            <motion.div 
              key={project.id} 
              className="sae-item"
              variants={fadeInUp}
              onClick={() => openModal(project)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {project.mediaList && project.mediaList.length > 0 && (
                <div className="sae-image">
                  <img src={project.mediaList[0]} alt={project.title} />
                </div>
              )}
              
              <div className="sae-content">
                <div className="sae-pills">
                  {(project.tags || []).map(tag => (
                    <span key={tag} className="pill">{tag}</span>
                  ))}
                </div>

                <h3 className="sae-name">{project.title}</h3>
                <p className="sae-desc">
                  {project.description.substring(0, 150)}...
                </p>

                <div className="sae-link">
                  En savoir plus <span>→</span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </motion.section>

      {/* ═══ TP ═══ */}
      <motion.section 
        id="tp" 
        className="section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={staggerContainer}
      >
        <motion.div variants={fadeInUp} className="section-label">02 — TRAVAUX PRATIQUES</motion.div>
        <motion.h2 variants={fadeInUp} className="big-title">Mes TPs</motion.h2>
        
        <motion.div variants={fadeInUp} className="sae-grid">
          {tpProjects.map((project, i) => (
            <motion.div 
              key={`tp-${project.id}`} 
              className="sae-item"
              variants={fadeInUp}
              onClick={() => openModal(project)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {project.mediaList && project.mediaList.length > 0 && (
                <div className="sae-image">
                  <img src={project.mediaList[0]} alt={project.title} />
                </div>
              )}
              
              <div className="sae-content">
                <div className="sae-pills">
                  {(project.tags || []).map(tag => (
                    <span key={tag} className="pill">{tag}</span>
                  ))}
                </div>

                <h3 className="sae-name">{project.title}</h3>
                <p className="sae-desc">
                  {project.description.substring(0, 150)}...
                </p>

                <div className="sae-link">
                  En savoir plus <span>→</span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </motion.section>
      {/* ═══ EXPÉRIENCES & PARCOURS ═══ */}
      <motion.section 
        id="experiences" 
        className="section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={staggerContainer}
      >
        <motion.div variants={fadeInUp} className="section-label">03 — PARCOURS</motion.div>
        <motion.h2 variants={fadeInUp} className="big-title">Mon Expérience</motion.h2>

        <div className="timeline">
          {(experiences.length > 0 ? experiences : [
            {
              date: "Sept 2025 – Aujourd'hui",
              title: "BUT GEII",
              company: "IUT Sénart-Fontainebleau",
              description: "Formation spécialisée en automatismes, systèmes embarqués et informatique industrielle."
            },
            {
              date: "2024 – 2025",
              title: "Projet Personnel",
              company: "Développement Web",
              description: "Création de sites web et d'applications interactives en autodidacte."
            }
          ]).map((exp, i) => (
            <motion.div key={i} variants={fadeInUp} className="timeline-item" style={{ 
              marginBottom: '24px', 
              padding: '24px', 
              background: 'var(--bg-card)', 
              borderRadius: '16px',
              border: '1px solid var(--border-glass)',
              borderLeft: '4px solid var(--accent)'
            }}>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: '11px', color: 'var(--accent)', marginBottom: '8px' }}>{exp.date}</div>
              <h3 style={{ fontSize: '20px', marginBottom: '4px' }}>{exp.title}</h3>
              <h4 style={{ fontSize: '14px', color: '#ccc', marginBottom: '12px' }}>{exp.company}</h4>
              <p style={{ color: 'var(--text-muted)' }}>{exp.description || exp.desc}</p>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* ═══ CV ═══ */}
      <motion.section 
        id="cv" 
        className="section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={staggerContainer}
      >
        <motion.div variants={fadeInUp} className="section-label">04 — MON CV</motion.div>
        <motion.h2 variants={fadeInUp} className="big-title">Curriculum Vitae</motion.h2>

        <motion.p variants={fadeInUp} className="about-intro">
          Retrouvez ci-dessous mon CV complet détaillant mes compétences techniques (C++, React, IoT) et mon parcours.
        </motion.p>

        <motion.div variants={fadeInUp} style={{ marginTop: '40px', maxWidth: '800px' }}>
          <div className="cv-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '24px' }}>
            <p style={{ color: 'var(--text-muted)' }}>Téléchargez mon CV au format PDF pour une vue complète de mon profil.</p>
            <a href={settings?.cv_url || '#'} target="_blank" rel="noreferrer" style={{ 
              display: 'inline-block', 
              padding: '16px 32px', 
              background: 'var(--accent)', 
              color: '#000', 
              textDecoration: 'none', 
              borderRadius: '8px', 
              fontWeight: 'bold',
              boxShadow: '0 0 20px var(--glow-accent)'
            }}>
              Télécharger le CV
            </a>
          </div>
        </motion.div>
      </motion.section>

      {/* ═══ CONTACT ═══ */}
      <motion.section 
        id="contact" 
        className="section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={staggerContainer}
      >
        <motion.div variants={fadeInUp} className="section-label">CONTACT</motion.div>
        <motion.h2 variants={fadeInUp} className="big-title">Où me contacter</motion.h2>
        
        <motion.div variants={fadeInUp} style={{ marginTop: '40px', display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          {settings?.contact_email && (
            <a href={`mailto:${settings.contact_email}`} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 24px', background: 'var(--bg-card)', border: '1px solid var(--border-glass)', borderRadius: '12px', color: 'var(--text-main)', textDecoration: 'none' }}>
              <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>Email :</span> {settings.contact_email}
            </a>
          )}
          {settings?.contact_phone && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 24px', background: 'var(--bg-card)', border: '1px solid var(--border-glass)', borderRadius: '12px' }}>
              <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>Téléphone :</span> {settings.contact_phone}
            </div>
          )}
          {settings?.contact_linkedin && (
            <a href={settings.contact_linkedin} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 24px', background: 'var(--accent)', color: '#000', borderRadius: '12px', textDecoration: 'none', fontWeight: 'bold' }}>
              Voir mon LinkedIn <ChevronRight size={18} />
            </a>
          )}
          {(!settings?.contact_email && !settings?.contact_phone && !settings?.contact_linkedin) && (
            <p style={{ color: 'var(--text-muted)' }}>Les informations de contact seront bientôt disponibles.</p>
          )}
        </motion.div>
      </motion.section>

      {/* FOOTER */}
      <footer>
        © 2026 Lévi-lucas Mbemba Muzita. Portfolio V2.
      </footer>

      {/* ═══ FENÊTRE MODALE (ANIMÉE) ═══ */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div 
            className="modal-overlay open" 
            onClick={closeModal}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="modal-content" 
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
            >
              <button className="modal-close" onClick={closeModal}>
                <X size={24} />
              </button>
              
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: '12px', color: 'var(--accent)', letterSpacing: '0.15em', marginBottom: '12px' }}>
                PROJET {selectedProject.id}
              </div>
              <h2 style={{ fontSize: '36px', fontWeight: '800', marginBottom: '24px', lineHeight: 1.2 }}>
                {selectedProject.title}
              </h2>
              
              <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', flexWrap: 'wrap' }}>
                {(selectedProject.tags || []).map(tag => (
                  <span key={tag} className="pill">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="modal-media" style={{ display: 'grid', gridTemplateColumns: selectedProject.mediaList?.length > 1 ? 'repeat(auto-fit, minmax(250px, 1fr))' : '1fr', gap: '16px', marginBottom: '24px' }}>
                {(selectedProject.mediaList || []).map((url, index) => {
                  const isVideo = url.toLowerCase().includes('.mp4') || url.toLowerCase().includes('.webm');
                  return isVideo ? (
                    <video key={index} controls autoPlay muted loop style={{ width: '100%', borderRadius: '12px', display: 'block', objectFit: 'cover' }}>
                      <source src={url} type="video/mp4" />
                    </video>
                  ) : (
                    <img key={index} src={url} alt={`${selectedProject.title} - Visual ${index + 1}`} style={{ width: '100%', borderRadius: '12px', display: 'block', objectFit: 'cover' }} />
                  );
                })}
                {selectedProject.youtubeEmbedUrl && (
                  <iframe 
                    width="100%" 
                    height="450" 
                    src={selectedProject.youtubeEmbedUrl} 
                    frameBorder="0" 
                    allowFullScreen
                    style={{ display: 'block', borderRadius: '12px', gridColumn: '1 / -1' }}
                  ></iframe>
                )}
              </div>

              <p className="modal-desc">
                {selectedProject.description}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
