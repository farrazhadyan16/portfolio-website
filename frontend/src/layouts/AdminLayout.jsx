import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from '../styles/admin.module.css';

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const links = [
    { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
    { to: '/admin/bio', label: 'Edit Bio', icon: '👤' },
    { to: '/admin/experiences', label: 'Experiences', icon: '💼' },
    { to: '/admin/skills', label: 'Skills', icon: '⚡' },
    { to: '/admin/projects', label: 'Projects', icon: '🚀' },
    { to: '/admin/contact', label: 'Contact Info', icon: '📧' },
    { to: '/admin/messages', label: 'Messages', icon: '📬' },
  ];

  return (
    <div className={styles.adminLayout}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarLogo}>Portfolio</div>
        <div className={styles.sidebarSubtitle}>Admin Panel</div>
        
        <nav className={styles.sidebarNav}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `${styles.sidebarLink} ${isActive ? styles.sidebarLinkActive : ''}`
              }
            >
              <span className={styles.sidebarIcon}>{link.icon}</span>
              {link.label}
            </NavLink>
          ))}
        </nav>
        
        <div className={styles.sidebarFooter}>
          <a href="/" className={styles.sidebarLink} target="_blank" rel="noopener noreferrer">
            <span className={styles.sidebarIcon}>🌐</span>
            View Site
          </a>
          <button className={styles.logoutBtn} onClick={handleLogout}>
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>
      
      <main className={styles.mainContent}>
        <Outlet />
      </main>
    </div>
  );
}
