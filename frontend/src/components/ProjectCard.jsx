import { motion } from 'framer-motion';
import styles from '../styles/components.module.css';
import { resolveMediaUrl } from '../utils/media';
import { liveLink } from '../utils/liveLink';

export default function ProjectCard({ project, onClick }) {
  const techItems = (project.tech_stack || '').split(',').map((t) => t.trim()).filter(Boolean);
  const live = liveLink(project.live_url);

  return (
    <motion.div
      className={styles.projectCard}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, amount: 0.1 }}
      transition={{ duration: 0.5 }}
      whileHover={{ y: -8 }}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-haspopup="dialog"
      aria-label={`View details: ${project.title}${live ? ` (${live.badge.toLowerCase()})` : ''}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <div className={styles.projectImageWrapper}>
        {project.image_url ? (
          <img
            src={resolveMediaUrl(project.image_url)}
            alt={project.title}
            className={styles.projectImage}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className={styles.projectImagePlaceholder}>
            <span className={styles.projectImagePlaceholderText}>{project.title}</span>
          </div>
        )}
      </div>
      
      <div className={styles.projectBody}>
        <h3 className={styles.projectTitle}>{project.title}</h3>
        <p className={styles.projectDescription}>{project.description}</p>
        
        {techItems.length > 0 && (
          <div className={styles.projectTech}>
            {techItems.map((tech, i) => (
              <span key={i} className="badge">{tech.trim()}</span>
            ))}
          </div>
        )}

        <div className={styles.projectFooter} aria-hidden="true">
          <span className={styles.projectMore}>View details →</span>
          {live && <span className={styles.projectLive}>{live.badge}</span>}
        </div>
      </div>
    </motion.div>
  );
}
