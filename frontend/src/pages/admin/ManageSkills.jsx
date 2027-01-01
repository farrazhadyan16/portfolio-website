import { useState, useEffect } from 'react';
import api from '../../api/client';
import styles from '../../styles/admin.module.css';
import { resolveMediaUrl } from '../../utils/media';

export default function ManageSkills() {
  const [skills, setSkills] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [sectionDescription, setSectionDescription] = useState('');
  const [sectionLoading, setSectionLoading] = useState(false);
  const [form, setForm] = useState({ name: '', category: '', description: '', proficiency: 50, sort_order: 0, icon: '', brand_color: '#ffffff', is_primary: false });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [uploadError, setUploadError] = useState('');

  const fetchSkills = () => {
    api.get('/skills').then(res => setSkills(res.data || [])).catch(() => {});
  };

  useEffect(() => {
    fetchSkills();
    api.get('/bio')
      .then((res) => setSectionDescription(res.data.skills_description || ''))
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
        skills_description: sectionDescription,
        projects_description: bio.projects_description || '',
        experience_description: bio.experience_description || '',
        open_to_opportunities: bio.open_to_opportunities !== false,
        projects_built: Number.isFinite(bio.projects_built) ? bio.projects_built : 5,
        years_experience: Number.isFinite(bio.years_experience) ? bio.years_experience : 3,
        technologies_count: Number.isFinite(bio.technologies_count) ? bio.technologies_count : 10,
        about: bio.about || '',
        about_features: bio.about_features || '',
        avatar_url: bio.avatar_url || '',
        resume_url: bio.resume_url || '',
      });
      setMessage({ type: 'success', text: 'Skills section description updated!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to update section description' });
    } finally {
      setSectionLoading(false);
    }
  };

  const resetForm = () => {
    setForm({ name: '', category: '', description: '', proficiency: 50, sort_order: 0, icon: '', brand_color: '#ffffff', is_primary: false });
    setEditing(null);
    setShowModal(false);
    setUploadError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/admin/skills/${editing}`, form);
        setMessage({ type: 'success', text: 'Skill updated!' });
      } else {
        await api.post('/admin/skills', form);
        setMessage({ type: 'success', text: 'Skill created!' });
      }
      fetchSkills();
      resetForm();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed' });
    }
  };

  const handleEdit = (skill) => {
    setForm({
      name: skill.name,
      category: skill.category,
      description: skill.description || '',
      proficiency: skill.proficiency || 50,
      sort_order: skill.sort_order || 0,
      icon: skill.icon || '',
      brand_color: skill.brand_color || '#ffffff',
      is_primary: skill.is_primary || false,
    });
    setEditing(skill.ID || skill.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this skill?')) return;
    try {
      await api.delete(`/admin/skills/${id}`);
      fetchSkills();
      setMessage({ type: 'success', text: 'Skill deleted!' });
    } catch {
      setMessage({ type: 'error', text: 'Failed to delete' });
    }
  };

  const swapSort = async (skillA, skillB) => {
    if (!skillA || !skillB) return;
    const idA = skillA.ID || skillA.id;
    const idB = skillB.ID || skillB.id;
    const orderA = skillA.sort_order;
    const orderB = skillB.sort_order;
    const newOrderA = orderA === orderB ? orderB + 1 : orderB;
    const newOrderB = orderA === orderB ? orderA : orderA;
    try {
      await Promise.all([
        api.put(`/admin/skills/${idA}`, { ...skillA, sort_order: newOrderA }),
        api.put(`/admin/skills/${idB}`, { ...skillB, sort_order: newOrderB }),
      ]);
      fetchSkills();
    } catch {
      setMessage({ type: 'error', text: 'Failed to reorder' });
    }
  };

  const handleUpload = async (e) => {
    setUploadError('');
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setUploadError('File too large (max 2MB).');
      return;
    }
    if (!file.type.startsWith('image/')) {
      setUploadError('Only image files are allowed.');
      return;
    }
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/admin/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setForm(prev => ({ ...prev, icon: res.data.url }));
    } catch (err) {
      if (err.response?.status === 413) {
        setUploadError('Upload failed: File is too large.');
      } else {
        setUploadError(err.response?.data?.error || 'Upload failed');
      }
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Manage Skills</h1>
        <p className={styles.pageSubtitle}>Add and manage your technical skills</p>
      </div>
      
      {message.text && (
        <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {message.text}
        </div>
      )}

      <div className={styles.formCard} style={{ marginBottom: 24 }}>
        <div className="input-group">
          <label>Skills & Technologies Description</label>
          <textarea
            value={sectionDescription}
            onChange={(e) => setSectionDescription(e.target.value)}
            placeholder="Subtitle for Skills & Technologies section"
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
        ➕ Add Skill
      </button>
      
      <div className={styles.formCard}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th style={{ width: 80 }}>Order</th>
              <th>Name</th>
              <th>Category</th>
              <th>Primary</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {skills.map((skill, idx) => (
              <tr key={skill.ID || skill.id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', minWidth: 20 }}>{skill.sort_order}</span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <button
                        className="btn btn-outline btn-sm"
                        style={{ padding: '2px 7px', fontSize: '0.7rem', lineHeight: 1 }}
                        disabled={idx === 0 || skills[idx - 1]?.category !== skill.category}
                        onClick={() => swapSort(skill, skills[idx - 1])}
                        title="Move up"
                      >▲</button>
                      <button
                        className="btn btn-outline btn-sm"
                        style={{ padding: '2px 7px', fontSize: '0.7rem', lineHeight: 1 }}
                        disabled={idx === skills.length - 1 || skills[idx + 1]?.category !== skill.category}
                        onClick={() => swapSort(skill, skills[idx + 1])}
                        title="Move down"
                      >▼</button>
                    </div>
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {skill.icon && (
                      skill.icon.startsWith('/') || skill.icon.startsWith('http') ? (
                        <img src={resolveMediaUrl(skill.icon)} alt={skill.name} style={{ width: 20, height: 20, objectFit: 'contain' }} />
                      ) : (
                        <span style={{ color: skill.brand_color }}>■</span>
                      )
                    )}
                    {skill.name}
                  </div>
                </td>
                <td><span className="badge">{skill.category}</span></td>
                <td>{skill.is_primary ? '⭐ Yes' : 'No'}</td>
                <td>
                  <div className={styles.tableActions}>
                    <button className="btn btn-outline btn-sm" onClick={() => handleEdit(skill)}>✏️</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(skill.ID || skill.id)}>🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
            {skills.length === 0 && (
              <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>No skills yet. Click "Add Skill" to get started.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      
      {showModal && (
        <div className={styles.modalOverlay} onClick={(e) => e.target === e.currentTarget && resetForm()}>
          <div className={styles.modal}>
            <h2 className={styles.modalTitle}>{editing ? 'Edit Skill' : 'Add New Skill'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g., React" required />
              </div>
              <div className="input-group">
                <label>Category</label>
                <input type="text" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g., Frontend, Backend, DevOps" required />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Brief description of this skill" rows={3} />
              </div>
              <div className="input-group">
                <label>Icon (React Icon Name or Image)</label>
                {(form.icon?.startsWith('/') || form.icon?.startsWith('http')) && (
                  <img src={resolveMediaUrl(form.icon)} alt="Preview" style={{ height: 40, width: 40, objectFit: 'contain', marginBottom: 8 }} />
                )}
                <input type="file" accept="image/*, image/svg+xml" onChange={handleUpload} style={{ marginBottom: 8 }} />
                <small style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block', marginTop: 4 }}>Max size: 2MB. Formats: SVG, PNG, JPG, WEBP.</small>
                {uploadError && <div style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '8px', padding: '8px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '4px' }}>{uploadError}</div>}
                <input type="text" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="e.g. SiReact, or image URL" />
                <small style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>Search icons at <a href="https://react-icons.github.io/react-icons/icons/si/" target="_blank" rel="noreferrer" style={{ color: 'var(--accent)' }}>Simple Icons</a>, or upload your own SVG/PNG.</small>
              </div>
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                <div className="input-group" style={{ flex: 1, marginBottom: 0 }}>
                  <label>Brand Color</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input type="color" value={form.brand_color} onChange={(e) => setForm({ ...form, brand_color: e.target.value })} style={{ width: '40px', height: '40px', padding: '0', cursor: 'pointer' }} />
                    <input type="text" value={form.brand_color} onChange={(e) => setForm({ ...form, brand_color: e.target.value })} placeholder="#HEX" style={{ flex: 1 }} />
                  </div>
                </div>
                <div className="input-group" style={{ flex: 1, marginBottom: 0, justifyContent: 'center' }}>
                  <label>Primary Tech?</label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', height: '40px' }}>
                    <input type="checkbox" checked={form.is_primary} onChange={(e) => setForm({ ...form, is_primary: e.target.checked })} style={{ width: '20px', height: '20px' }} />
                    Yes, show star & gradient
                  </label>
                </div>
              </div>
              <div className="input-group" style={{ display: 'none' }}>
                <input type="hidden" value={form.proficiency} />
              </div>
              <div className="input-group">
                <label>Sort Order</label>
                <input type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })} />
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
