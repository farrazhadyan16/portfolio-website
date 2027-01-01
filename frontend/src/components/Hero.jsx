import { motion } from 'framer-motion';
import { FaFileLines } from 'react-icons/fa6';
import styles from '../styles/components.module.css';
import { resolveMediaUrl } from '../utils/media';
import { liveLink } from '../utils/liveLink';

export default function Hero({ bio, projects, onOpenProject }) {
  const heroDescription = bio?.hero_description || 'Passionate developer crafting digital experiences with clean code and creative design. Let\'s build something amazing together.';
  const isOpenToOpportunities = bio?.open_to_opportunities !== false;
  // The first featured project doubles as proof next to the introduction.
  const showcase = (projects || []).find(p => p.featured && p.image_url);

  return (
    <section className={styles.hero} id="hero">
      <div className={styles.heroContent}>
        <div>
        {isOpenToOpportunities && (
          <motion.div
            className={styles.heroStatus}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <span className={styles.heroStatusDot} />
            OPEN TO OPPORTUNITIES
          </motion.div>
        )}

        <motion.h1
          className={styles.heroHeading}
          style={{ textWrap: 'balance' }}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
        >
          <span style={{ whiteSpace: 'nowrap' }}>Full-Stack</span> Software Engineer
        </motion.h1>

        <motion.p
          className={styles.heroDescription}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
        >
          {heroDescription}
        </motion.p>

        <motion.div
          className={styles.heroActions}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
        >
          <a href="#contact" className="btn btn-primary">Get in Touch →</a>
          <a href="#projects" className="btn btn-outline">View Projects</a>
          {bio?.resume_url && (
            <a href={resolveMediaUrl(bio.resume_url)} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
              <FaFileLines aria-hidden="true" /> Resume
            </a>
          )}
        </motion.div>
        </div>

        {showcase && <Showcase project={showcase} onClick={() => onOpenProject(showcase)} />}
      </div>
    </section>
  );
}

function Showcase({ project, onClick }) {
  const live = liveLink(project.live_url);
  const name = project.title.split(' - ')[0];
  const summary = (project.description || '').match(/^.*?[.!?](?=\s|$)/)?.[0] || project.description;

  return (
    <motion.button
      type="button"
      className={styles.heroShowcase}
      onClick={onClick}
      aria-haspopup="dialog"
      aria-label={`View details: ${project.title}${live ? ` (${live.badge.toLowerCase()})` : ''}`}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.3 }}
    >
      <img src={resolveMediaUrl(project.image_url)} alt="" className={styles.heroShowcaseImage} decoding="async" />
      <span className={styles.heroShowcaseCaption}>
        <strong>{name}</strong>
        <span>{summary}</span>
        {live && <span className={styles.projectLive}>{live.badge}</span>}
      </span>
    </motion.button>
  );
}
