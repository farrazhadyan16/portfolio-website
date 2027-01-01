import { motion } from 'framer-motion';
import { FaBriefcase, FaGraduationCap, FaLaptopCode, FaRocket } from 'react-icons/fa6';
import { useScrollReveal } from '../hooks/useScrollReveal';
import styles from '../styles/components.module.css';

// Names that can be entered as a card's icon in the admin panel; anything else,
// such as an emoji, is shown as text.
const FEATURE_ICONS = { FaBriefcase, FaGraduationCap, FaLaptopCode, FaRocket };

function FeatureIcon({ name }) {
  const Icon = FEATURE_ICONS[name];
  return Icon ? <Icon aria-hidden="true" /> : name;
}

const FEATURES = [
  {
    icon: '💻',
    title: 'Builder Mindset',
    desc: 'I build real projects with real code, from open-source tools to production applications.',
  },
  {
    icon: '🎨',
    title: 'Creative Design',
    desc: 'Combining aesthetics with functionality to create memorable user experiences.',
  },
  {
    icon: '🚀',
    title: 'Modern Stack',
    desc: 'Working with cutting-edge technologies to deliver performant, scalable solutions.',
  },
  {
    icon: '🤝',
    title: 'Team Player',
    desc: 'Experience collaborating in teams, sharing knowledge, and growing together.',
  },
];

function getFeatures(bio) {
  if (!bio?.about_features) return FEATURES;

  try {
    const parsed = JSON.parse(bio.about_features);
    if (!Array.isArray(parsed) || parsed.length === 0) return FEATURES;

    return parsed
      .filter((item) => item && item.title && item.desc)
      .map((item) => ({
        icon: item.icon || '•',
        title: item.title,
        desc: item.desc,
      }));
  } catch {
    return FEATURES;
  }
}

export default function About({ bio }) {
  const ref = useScrollReveal();
  const features = getFeatures(bio);

  return (
    <section className={styles.about} id="about" ref={ref}>
      <div className={styles.aboutContainer}>
        <div className={styles.sectionHeadRow}>
          <span className={styles.sectionIndex}>01.</span>
          <span className={styles.sectionLine} />
          <p className="section-label" style={{ marginBottom: 0 }}>About</p>
        </div>

        <div className={styles.aboutGrid}>
          <div className={styles.aboutImage}>
            {bio?.avatar_url ? (
              <img src={bio.avatar_url} alt={bio.full_name || 'Avatar'} loading="lazy" decoding="async" />
            ) : (
              <div style={{
                width: '100%',
                maxWidth: 400,
                height: 400,
                borderRadius: 'var(--radius-lg)',
                background: 'var(--accent-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '5rem',
                border: '1px solid var(--border-subtle)',
              }}>
                👤
              </div>
            )}
            <div className={styles.aboutImageDecor} />
          </div>
        
          <div className={styles.aboutText}>
            <h2 className="section-title">About Me</h2>
            {bio?.about?.split('\n').map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            )) || (
              <>
                <p>I am a software developer with a deep passion for problem-solving, crafting robust software architectures, and exploring self-hosted infrastructure.</p>
                <p>My journey in tech is driven by curiosity and a desire to build things that matter. Whether it's designing clean backend APIs, creating intuitive frontend experiences, or orchestrating Docker containers for my homeserver, I enjoy turning complex challenges into elegant solutions.</p>
              </>
            )}
          </div>
        </div>

        <div className={styles.aboutFeatures}>
          {features.map((feature, i) => (
            <motion.div
              key={i}
              className={styles.featureCard}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <div className={styles.featureIcon}><FeatureIcon name={feature.icon} /></div>
              <div className={styles.featureTitle}>{feature.title}</div>
              <div className={styles.featureDesc}>{feature.desc}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
