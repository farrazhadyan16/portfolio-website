import styles from '../styles/components.module.css';

export default function Footer({ bio }) {
  const brandName = bio?.full_name || 'Portfolio';

  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <p className={styles.footerCopy}>© {new Date().getFullYear()} {brandName}</p>

        <div className={styles.footerNav}>
          <a href="#hero" className={styles.footerBackTop}>Top</a>
          <a href="#projects" className={styles.footerBackTop}>Projects</a>
          <a href="#contact" className={styles.footerBackTop}>Contact</a>
          <a href="https://github.com/farrazhadyan16/portfolio-website" target="_blank" rel="noopener noreferrer" className={styles.footerBackTop}>Source code</a>
        </div>
      </div>
    </footer>
  );
}
