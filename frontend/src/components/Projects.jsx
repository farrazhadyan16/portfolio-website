import { useScrollReveal } from '../hooks/useScrollReveal';
import ProjectCard from './ProjectCard';
import styles from '../styles/components.module.css';

export default function Projects({ projects, bio, onOpenProject }) {
  const ref = useScrollReveal();
  const sectionDescription = bio?.projects_description || 'Work for businesses, organizations, and my own use.';

  return (
    <section className={styles.projects} id="projects" ref={ref}>
      <div className={styles.projectsContainer}>
        <div className={styles.sectionHeadRow}>
          <span className={styles.sectionIndex}>03.</span>
          <span className={styles.sectionLine} />
          <p className="section-label" style={{ marginBottom: 0 }}>Projects</p>
        </div>
        <h2 className="section-title">Selected Projects</h2>
        <p className="section-subtitle">{sectionDescription}</p>
        
        <div className={styles.projectGrid}>
          {(projects || []).filter(project => project.featured).map((project) => (
            <ProjectCard key={project.ID || project.id} project={project} onClick={() => onOpenProject(project)} />
          ))}
        </div>
        
        {(!projects || projects.filter(p => p.featured).length === 0) && (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '40px' }}>
            Featured projects will appear here once added via the admin panel.
          </p>
        )}
      </div>
    </section>
  );
}
