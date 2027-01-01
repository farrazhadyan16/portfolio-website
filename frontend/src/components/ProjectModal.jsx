import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import styles from '../styles/components.module.css';
import ProjectGallery from './ProjectGallery';
import { liveLink } from '../utils/liveLink';

export default function ProjectModal({ project, onClose }) {
  const closeBtnRef = useRef(null);

  // Lock body scroll, handle Esc, and move focus into the dialog and back
  useEffect(() => {
    if (!project) return;
    
    document.body.style.overflow = 'hidden';
    const previousFocus = document.activeElement;
    closeBtnRef.current?.focus();
    
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.body.style.overflow = '';
      previousFocus?.focus?.();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;

  const live = liveLink(project.live_url);
  const techItems = (project.tech_stack || '').split(',').map((t) => t.trim()).filter(Boolean);
  const mediaUrls = (project.media_urls || '').split(',').map((u) => u.trim()).filter(Boolean);
  
  // Combine main image with extra media
  const allMedia = [...new Set([project.image_url, ...mediaUrls].filter(Boolean))];

  return createPortal(
    <AnimatePresence>
      <div className={styles.modalBackdrop} onClick={onClose}>
        <motion.div
          className={styles.modalContent}
          role="dialog"
          aria-modal="true"
          aria-label={project.title}
          onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          <button ref={closeBtnRef} className={styles.modalCloseBtn} onClick={onClose} aria-label="Close modal">
            ✕
          </button>
          
          <div className={styles.modalBodyWrapper}>
            {/* Pictures */}
            {allMedia.length > 0 ? (
              <ProjectGallery title={project.title} urls={allMedia} />
            ) : (
              <div className={styles.gallery}>
                <div className={styles.projectImagePlaceholder} style={{ width: '100%', height: '350px', borderRadius: 'var(--radius-md) var(--radius-md) 0 0' }}>
                  <span className={styles.projectImagePlaceholderText}>{project.title}</span>
                </div>
              </div>
            )}
            
            {/* Content Section */}
            <div className={styles.modalTextContent}>
              <h2 className={styles.modalTitle}>{project.title}</h2>
              
              {techItems.length > 0 && (
                <div className={styles.projectTech} style={{ marginBottom: '24px' }}>
                  {techItems.map((tech, i) => (
                    <span key={i} className="badge">{tech}</span>
                  ))}
                </div>
              )}
              
              {(live || project.github_url) && (
                <div className={styles.modalActions}>
                  {live && (
                    <a href={live.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                      {live.action}
                    </a>
                  )}
                  {project.github_url && (
                    <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                      View Code ↗
                    </a>
                  )}
                </div>
              )}

              <div className={styles.modalDescription}>
                <p>{project.description}</p>
                {project.technical_details && (
                  <div className={styles.modalTechnicalDetails}>
                    <h3>Technical Details</h3>
                    {project.technical_details.split('\n').map((para, i) => (
                      <p key={i}>{para}</p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
}
