import { useState } from 'react';
import { FaEnvelope, FaFileLines, FaGithub, FaLinkedinIn, FaXTwitter } from 'react-icons/fa6';
import { useScrollReveal } from '../hooks/useScrollReveal';
import styles from '../styles/components.module.css';
import api from '../api/client';
import { resolveMediaUrl } from '../utils/media';

export default function Contact({ contact, bio }) {
  const ref = useScrollReveal();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' }); // 'sending', 'success', 'error'

  const socialLinks = [
    { icon: <FaEnvelope />, platform: 'Email', handle: contact?.email, href: contact?.email ? `mailto:${contact.email}` : null },
    { icon: <FaGithub />, platform: 'GitHub', handle: contact?.github_url ? extractHandle(contact.github_url) : null, href: contact?.github_url },
    { icon: <FaLinkedinIn />, platform: 'LinkedIn', handle: contact?.linkedin_url ? extractHandle(contact.linkedin_url) : null, href: contact?.linkedin_url },
    { icon: <FaXTwitter />, platform: 'Twitter / X', handle: contact?.twitter_url ? extractHandle(contact.twitter_url) : null, href: contact?.twitter_url },
    { icon: <FaFileLines />, platform: 'Resume', handle: bio?.resume_url ? 'View PDF' : null, href: resolveMediaUrl(bio?.resume_url) },
  ].filter(item => item.handle);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: 'sending', text: 'Sending...' });

    try {
      await api.post('/messages', formData);
      setStatus({ type: 'success', text: '✓ Message sent! I\'ll get back to you soon.' });
      setFormData({ name: '', email: '', message: '' });
      setTimeout(() => setStatus({ type: '', text: '' }), 5000);
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to send message. Please try again.';
      setStatus({ type: 'error', text: errorMsg });
      setTimeout(() => setStatus({ type: '', text: '' }), 5000);
    }
  };

  const isSending = status.type === 'sending';

  return (
    <section className={styles.contact} id="contact" ref={ref}>
      <div className={styles.contactContainer}>
        <div className={styles.sectionHeadRow}>
          <span className={styles.sectionIndex}>05.</span>
          <span className={styles.sectionLine} />
          <p className="section-label" style={{ marginBottom: 0 }}>Contact</p>
        </div>

        <h2 className="section-title">Have a role or project in mind?</h2>
        <p className="section-subtitle">
          {contact?.description || "Send me an email or use the form. I'd be happy to talk about it."}
        </p>

        <div className={styles.contactContent}>
          <div className={styles.contactInfo}>
            <div className={styles.contactSocials}>
              {socialLinks.map((link, i) => (
                <a
                  key={i}
                  href={link.href}
                  className={styles.socialLink}
                  {...(!link.href.startsWith('mailto:') && { target: '_blank', rel: 'noopener noreferrer' })}
                >
                  <span className={styles.socialLinkIcon}>{link.icon}</span>
                  <div className={styles.socialLinkInfo}>
                    <span className={styles.socialLinkPlatform}>{link.platform}</span>
                    <span className={styles.socialLinkHandle}>{link.handle}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>

          <form className={styles.contactForm} onSubmit={handleSubmit}>
            <h4 className={styles.contactFormTitle}>Send me a message</h4>

            {status.text && status.type !== 'sending' && (
              <div className={`${styles.formAlert} ${status.type === 'success' ? styles.formAlertSuccess : styles.formAlertError}`}>
                {status.text}
              </div>
            )}

            <div className={styles.formGroup}>
              <label htmlFor="contact-name">Your Name</label>
              <input
                id="contact-name"
                type="text"
                placeholder="Your full name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                required
                maxLength={100}
                disabled={isSending}
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="contact-email">Your Email</label>
              <input
                id="contact-email"
                type="email"
                placeholder="you@email.com"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                required
                maxLength={254}
                disabled={isSending}
              />
            </div>
            <div className={styles.formGroup}>
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                placeholder="Tell me about the role or project"
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                required
                maxLength={5000}
                disabled={isSending}
              />
            </div>
            <button type="submit" className={styles.formSubmit} disabled={isSending}>
              {isSending ? 'Sending...' : 'Send Message →'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

function extractHandle(url) {
  if (!url) return null;
  try {
    const pathname = new URL(url).pathname;
    return pathname.replace(/^\/+|\/+$/g, '') || url;
  } catch {
    return url;
  }
}
