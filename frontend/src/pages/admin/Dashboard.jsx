import { useState, useEffect } from 'react';
import api from '../../api/client';
import styles from '../../styles/admin.module.css';

export default function Dashboard() {
  const [stats, setStats] = useState({ projects: 0, skills: 0, experiences: 0 });

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(res => setStats(res.data.stats))
      .catch(() => {});
  }, []);

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Dashboard</h1>
        <p className={styles.pageSubtitle}>Overview of your portfolio content</p>
      </div>
      
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>🚀</div>
          <div className={styles.statNumber}>{stats.projects}</div>
          <div className={styles.statLabel}>Projects</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>⚡</div>
          <div className={styles.statNumber}>{stats.skills}</div>
          <div className={styles.statLabel}>Skills</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>💼</div>
          <div className={styles.statNumber}>{stats.experiences}</div>
          <div className={styles.statLabel}>Experiences</div>
        </div>
      </div>
      
      <div className={styles.formCard}>
        <h3 style={{ marginBottom: 16, fontFamily: 'var(--font-heading)' }}>Quick Links</h3>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <a href="/admin/bio" className="btn btn-outline btn-sm">✏️ Edit Bio</a>
          <a href="/admin/experiences" className="btn btn-outline btn-sm">💼 Manage Experiences</a>
          <a href="/admin/projects" className="btn btn-outline btn-sm">➕ Manage Projects</a>
          <a href="/admin/skills" className="btn btn-outline btn-sm">⚡ Manage Skills</a>
          <a href="/admin/contact" className="btn btn-outline btn-sm">📧 Edit Contact</a>
          <a href="/" target="_blank" className="btn btn-primary btn-sm">🌐 View Site</a>
        </div>
      </div>
    </div>
  );
}
