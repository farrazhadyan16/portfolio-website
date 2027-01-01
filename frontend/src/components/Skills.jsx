import { motion } from 'framer-motion';
import { useScrollReveal } from '../hooks/useScrollReveal';
import styles from '../styles/components.module.css';
import { resolveMediaUrl } from '../utils/media';
import SkillIcon from './SkillIcon';

export default function Skills({ skills, bio }) {
  const ref = useScrollReveal();
  const sectionDescription = bio?.skills_description || 'Technologies I use to bring ideas to life';

  // Group skills by category
  const grouped = (skills || []).reduce((acc, skill) => {
    const cat = skill.category || 'Other';
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(skill);
    return acc;
  }, {});

  // Sort categories by the lowest sort_order in each group
  const sortedCategories = Object.entries(grouped).sort(([, a], [, b]) => {
    const minA = Math.min(...a.map(s => s.sort_order || 0));
    const minB = Math.min(...b.map(s => s.sort_order || 0));
    return minA - minB;
  });

  return (
    <section className={styles.skills} id="skills" ref={ref}>
      <div className={styles.skillsContainer}>
        <div className={styles.sectionHeadRow}>
          <span className={styles.sectionIndex}>02.</span>
          <span className={styles.sectionLine} />
          <p className="section-label" style={{ marginBottom: 0 }}>Skills</p>
        </div>
        <h2 className="section-title">Tools & Technologies</h2>
        <p className="section-subtitle">{sectionDescription}</p>
        
        <div className={styles.skillsPanels}>
          {sortedCategories.map(([category, categorySkills], categoryIndex) => (
            <motion.div
              key={category}
              className={styles.skillPanel}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.1 }}
              transition={{ duration: 0.4, delay: categoryIndex * 0.08 }}
            >
              <h3 className={styles.skillCategoryTitle}>{category}</h3>
              <div className={styles.skillGrid}>
              {categorySkills.map((skill, index) => {
                return (
                  <motion.div
                    key={skill.ID || skill.id || index}
                    className={`${styles.skillCard} ${skill.is_primary ? styles.skillCardPrimary : ''}`}
                    style={{
                      '--brand-color': skill.brand_color || 'var(--accent)',
                    }}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: false, amount: 0.2 }}
                    transition={{ duration: 0.3, delay: index * 0.04 }}
                  >
                    <div className={styles.skillInfo}>
                      {skill.icon && (skill.icon.startsWith('/') || skill.icon.startsWith('http')) ? (
                        <img src={resolveMediaUrl(skill.icon)} alt={skill.name} className={styles.skillIcon} style={{ width: 18, height: 18, objectFit: 'contain' }} />
                      ) : (
                        skill.icon && <SkillIcon name={skill.icon} className={styles.skillIcon} />
                      )}
                      <div className={styles.skillName}>{skill.name}</div>
                      {skill.is_primary && <span className={styles.skillPrimaryStar}>⭐</span>}
                    </div>
                  </motion.div>
                );
              })}
              </div>
            </motion.div>
          ))}
        </div>
        
        {(!skills || skills.length === 0) && (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>
            Skills will appear here once added via the admin panel.
          </p>
        )}
      </div>
    </section>
  );
}
