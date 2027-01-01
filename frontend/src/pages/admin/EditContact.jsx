import { useState, useEffect } from 'react';
import api from '../../api/client';
import styles from '../../styles/admin.module.css';

export default function EditContact() {
  const [form, setForm] = useState({
    email: '', phone: '', location: '', description: '', github_url: '', linkedin_url: '', twitter_url: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/contact').then(res => {
      setForm({
        email: res.data.email || '',
        phone: res.data.phone || '',
        location: res.data.location || '',
        description: res.data.description || '',
        github_url: res.data.github_url || '',
        linkedin_url: res.data.linkedin_url || '',
        twitter_url: res.data.twitter_url || '',
      });
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      await api.put('/admin/contact', form);
      setMessage({ type: 'success', text: 'Contact info updated!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to update' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Edit Contact</h1>
        <p className={styles.pageSubtitle}>How can people reach you?</p>
      </div>
      
      {message.text && (
        <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {message.text}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className={styles.formCard}>
          <div className="input-group">
            <label>📧 Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="hello@example.com" />
          </div>
          <div className="input-group">
            <label>📱 Phone</label>
            <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+62 812 3456 7890" />
          </div>
          <div className="input-group">
            <label>📍 Location</label>
            <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Jakarta, Indonesia" />
          </div>
          <div className="input-group">
            <label>� Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Tell visitors how you prefer to be contacted or any other info" rows={4} />
          </div>
          <div className="input-group">
            <label>�🐙 GitHub URL</label>
            <input type="text" value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} placeholder="https://github.com/username" />
          </div>
          <div className="input-group">
            <label>💼 LinkedIn URL</label>
            <input type="text" value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} placeholder="https://linkedin.com/in/username" />
          </div>
          <div className="input-group">
            <label>🐦 Twitter URL</label>
            <input type="text" value={form.twitter_url} onChange={(e) => setForm({ ...form, twitter_url: e.target.value })} placeholder="https://twitter.com/username" />
          </div>
          <div className={styles.formActions}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : '💾 Save Changes'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
