import { useState, useEffect } from 'react';
import api from '../../api/client';
import styles from '../../styles/admin.module.css';

const initialForm = {
  company: '',
  role: '',
  location: '',
  employment_type: '',
  start_period: '',
  end_period: '',
  is_current: false,
  description: '',
  tech_stack: '',
  sort_order: 0,
};

export default function ManageExperiences() {
  const [experiences, setExperiences] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [sectionDescription, setSectionDescription] = useState('');
  const [sectionLoading, setSectionLoading] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState({ type: '', text: '' });

  const fetchExperiences = () => {
    api.get('/experiences').then((res) => setExperiences(res.data || [])).catch(() => {});
  };

  useEffect(() => {
    fetchExperiences();
    api.get('/bio')
      .then((res) => setSectionDescription(res.data.experience_description || ''))
      .catch(() => {});
  }, []);

  const handleSaveSectionDescription = async () => {
    setSectionLoading(true);
    try {
      const bioRes = await api.get('/bio');
      const bio = bioRes.data || {};
      await api.put('/admin/bio', {
        full_name: bio.full_name || '',
        tagline: bio.tagline || '',
        hero_description: bio.hero_description || '',
        skills_description: bio.skills_description || '',
        projects_description: bio.projects_description || '',
        experience_description: sectionDescription,
        open_to_opportunities: bio.open_to_opportunities !== false,
        projects_built: Number.isFinite(bio.projects_built) ? bio.projects_built : 5,
        years_experience: Number.isFinite(bio.years_experience) ? bio.years_experience : 3,
        technologies_count: Number.isFinite(bio.technologies_count) ? bio.technologies_count : 10,
        about: bio.about || '',
        about_features: bio.about_features || '',
        avatar_url: bio.avatar_url || '',
        resume_url: bio.resume_url || '',
      });
      setMessage({ type: 'success', text: 'Experience section description updated!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to update section description' });
    } finally {
      setSectionLoading(false);
    }
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditing(null);
    setShowModal(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      end_period: form.is_current ? '' : form.end_period,
    };

    try {
      if (editing) {
        await api.put(`/admin/experiences/${editing}`, payload);
        setMessage({ type: 'success', text: 'Experience updated!' });
      } else {
        await api.post('/admin/experiences', payload);
        setMessage({ type: 'success', text: 'Experience created!' });
      }
      fetchExperiences();
      resetForm();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed' });
    }
  };

  const handleEdit = (experience) => {
    setForm({
      company: experience.company || '',
      role: experience.role || '',
      location: experience.location || '',
      employment_type: experience.employment_type || '',
      start_period: experience.start_period || '',
      end_period: experience.end_period || '',
      is_current: experience.is_current || false,
      description: experience.description || '',
      tech_stack: experience.tech_stack || '',
      sort_order: experience.sort_order || 0,
    });
    setEditing(experience.ID || experience.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this experience?')) return;
    try {
      await api.delete(`/admin/experiences/${id}`);
      fetchExperiences();
      setMessage({ type: 'success', text: 'Experience deleted!' });
    } catch {
      setMessage({ type: 'error', text: 'Failed to delete' });
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Manage Experiences</h1>
        <p className={styles.pageSubtitle}>Maintain your work history and key achievements</p>
      </div>

      {message.text && (
        <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {message.text}
        </div>
      )}

      <div className={styles.formCard} style={{ marginBottom: 24 }}>
        <div className="input-group">
          <label>Experience Description</label>
          <textarea
            value={sectionDescription}
            onChange={(e) => setSectionDescription(e.target.value)}
            placeholder="Subtitle for Experience section"
            rows={2}
          />
        </div>
        <div className={styles.formActions}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleSaveSectionDescription}
            disabled={sectionLoading}
          >
            {sectionLoading ? 'Saving...' : '💾 Save Section Description'}
          </button>
        </div>
      </div>

      <button className="btn btn-primary" onClick={() => { resetForm(); setShowModal(true); }} style={{ marginBottom: 24 }}>
        ➕ Add Experience
      </button>

      <div className={styles.formCard}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th>Role</th>
              <th>Company</th>
              <th>Period</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {experiences.map((experience) => (
              <tr key={experience.ID || experience.id}>
                <td style={{ fontWeight: 600 }}>{experience.role}</td>
                <td>{experience.company}</td>
                <td>{experience.start_period} - {experience.is_current ? 'Present' : (experience.end_period || 'Present')}</td>
                <td>
                  <div className={styles.tableActions}>
                    <button className="btn btn-outline btn-sm" onClick={() => handleEdit(experience)}>✏️</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(experience.ID || experience.id)}>🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
            {experiences.length === 0 && (
              <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>No experiences yet. Click "Add Experience" to get started.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className={styles.modalOverlay} onClick={(e) => e.target === e.currentTarget && resetForm()}>
          <div className={styles.modal}>
            <h2 className={styles.modalTitle}>{editing ? 'Edit Experience' : 'Add New Experience'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Role</label>
                <input type="text" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder="e.g., Senior Frontend Developer" required />
              </div>
              <div className="input-group">
                <label>Company</label>
                <input type="text" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="e.g., Example Tech" required />
              </div>
              <div className="input-group">
                <label>Location</label>
                <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Jakarta, Indonesia" />
              </div>
              <div className="input-group">
                <label>Employment Type</label>
                <input type="text" value={form.employment_type} onChange={(e) => setForm({ ...form, employment_type: e.target.value })} placeholder="Full-time, Contract, Freelance" />
              </div>
              <div className="input-group">
                <label>Start Period</label>
                <input type="text" value={form.start_period} onChange={(e) => setForm({ ...form, start_period: e.target.value })} placeholder="Jan 2024" required />
              </div>
              <div className="input-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.is_current} onChange={(e) => setForm({ ...form, is_current: e.target.checked })} />
                  I currently work here
                </label>
              </div>
              {!form.is_current && (
                <div className="input-group">
                  <label>End Period</label>
                  <input type="text" value={form.end_period} onChange={(e) => setForm({ ...form, end_period: e.target.value })} placeholder="Mar 2026" />
                </div>
              )}
              <div className="input-group">
                <label>Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Summarize your impact and responsibilities" rows={4} />
              </div>
              <div className="input-group">
                <label>Tech Stack (comma-separated)</label>
                <input type="text" value={form.tech_stack} onChange={(e) => setForm({ ...form, tech_stack: e.target.value })} placeholder="React, Go, PostgreSQL" />
              </div>
              <div className="input-group">
                <label>Sort Order</label>
                <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value, 10) || 0 })} />
              </div>
              <div className={styles.formActions}>
                <button type="submit" className="btn btn-primary">💾 Save</button>
                <button type="button" className="btn btn-outline" onClick={resetForm}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}