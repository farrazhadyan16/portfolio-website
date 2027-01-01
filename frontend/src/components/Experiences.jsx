import { motion } from 'framer-motion';
import { useScrollReveal } from '../hooks/useScrollReveal';
import styles from '../styles/components.module.css';

function getPeriod(experience) {
  const start = experience.start_period || 'Unknown';
  const end = experience.is_current ? 'Present' : (experience.end_period || 'Present');
  return `${start} – ${end}`;
}

export default function Experiences({ experiences, bio }) {
  const ref = useScrollReveal();
  const sectionDescription = bio?.experience_description || 'Freelance work and internships.';

  return (
    <section className={styles.experiences} id="experiences" ref={ref}>
      <div className={styles.experiencesContainer}>
        <div className={styles.sectionHeadRow}>
          <span className={styles.sectionIndex}>04.</span>
          <span className={styles.sectionLine} />
          <p className="section-label" style={{ marginBottom: 0 }}>Experience</p>
        </div>
        <h2 className="section-title">Work Experience</h2>
        <p className="section-subtitle">{sectionDescription}</p>

        <div className={styles.experienceTimeline}>
          <div className={styles.experienceRail} />
          {(experiences || []).map((experience, index) => (
            <motion.article
              key={experience.ID || experience.id || index}
              className={styles.experienceItem}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
            >
              <div className={styles.experienceDot} />

              <div className={styles.experienceCard}>
                <div className={styles.experienceTopRow}>
                  <h3 className={styles.experienceRole}>{experience.role}</h3>
                  <span className={styles.experiencePeriod}>{getPeriod(experience)}</span>
                </div>

                <div className={styles.experienceMetaRow}>
                  <span className={styles.experienceCompany}>{experience.company}</span>
                  <span className={styles.experienceMetaText}>
                    {[experience.location, experience.employment_type].filter(Boolean).join(' • ')}
                  </span>
                  {experience.is_current && <span className={styles.experienceCurrent}>Current</span>}
                </div>

                {experience.description && <p className={styles.experienceDescription}>{experience.description}</p>}

                {(experience.tech_stack || '').trim() && (
                  <div className={styles.experienceTech}>
                    {experience.tech_stack.split(',').filter(Boolean).map((tech, techIndex) => (
                      <span key={techIndex} className="badge">{tech.trim()}</span>
                    ))}
                  </div>
                )}
              </div>
            </motion.article>
          ))}
        </div>

        {(!experiences || experiences.length === 0) && (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>
            Experiences will appear here once added via the admin panel.
          </p>
        )}
      </div>
    </section>
  );
}