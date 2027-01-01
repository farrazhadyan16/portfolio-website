import { useState, useEffect } from 'react';
import api from '../../api/client';
import styles from '../../styles/admin.module.css';
import { resolveMediaUrl } from '../../utils/media';
import { compressImage } from '../../utils/image';

export default function ManageProjects() {
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [sectionDescription, setSectionDescription] = useState('');
  const [sectionLoading, setSectionLoading] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', image_url: '', live_url: '', github_url: '',
    tech_stack: '', technical_details: '', media_urls: '', featured: false, sort_order: 0
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [uploadError, setUploadError] = useState('');

  const fetchProjects = () => {
    api.get('/projects').then(res => setProjects(res.data || [])).catch(() => {});
  };

  useEffect(() => {
    fetchProjects();
    api.get('/bio')
      .then((res) => setSectionDescription(res.data.projects_description || ''))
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
        projects_description: sectionDescription,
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
      setMessage({ type: 'success', text: 'Projects section description updated!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to update section description' });
    } finally {
      setSectionLoading(false);
    }
  };

  const resetForm = () => {
    setForm({ title: '', description: '', image_url: '', live_url: '', github_url: '', tech_stack: '', technical_details: '', media_urls: '', featured: false, sort_order: 0 });
    setEditing(null);
    setShowModal(false);
    setUploadError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/admin/projects/${editing}`, form);
        setMessage({ type: 'success', text: 'Project updated!' });
      } else {
        await api.post('/admin/projects', form);
        setMessage({ type: 'success', text: 'Project created!' });
      }
      fetchProjects();
      resetForm();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed' });
    }
  };

  const handleEdit = (project) => {
    setForm({
      title: project.title,
      description: project.description || '',
      image_url: project.image_url || '',
      live_url: project.live_url || '',
      github_url: project.github_url || '',
      tech_stack: project.tech_stack || '',
      technical_details: project.technical_details || '',
      media_urls: project.media_urls || '',
      featured: project.featured || false,
      sort_order: project.sort_order || 0,
    });
    setEditing(project.ID || project.id);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this project?')) return;
    try {
      await api.delete(`/admin/projects/${id}`);
      fetchProjects();
      setMessage({ type: 'success', text: 'Project deleted!' });
    } catch {
      setMessage({ type: 'error', text: 'Failed to delete' });
    }
  };

  const handleUpload = async (e) => {
    setUploadError('');
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File too large (max 5MB).');
      return;
    }
    if (!file.type.startsWith('image/')) {
      setUploadError('Only image files are allowed.');
      return;
    }
    const formData = new FormData();
    formData.append('file', await compressImage(file));
    try {
      const res = await api.post('/admin/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setForm(prev => ({ ...prev, image_url: res.data.url }));
    } catch (err) {
      if (err.response?.status === 413) {
        setUploadError('Upload failed: File is too large for the server.');
      } else {
        setUploadError(err.response?.data?.error || 'Upload failed');
      }
    }
  };

  const handleMultipleUpload = async (e) => {
    setUploadError('');
    const files = Array.from(e.target.files);
    if (!files.length) return;
    
    // Validate all files before uploading
    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        setUploadError(`File "${file.name}" is too large (max 5MB).`);
        return;
      }
      if (!file.type.startsWith('image/')) {
        setUploadError(`File "${file.name}" is not an image.`);
        return;
      }
    }
    
    try {
      const urls = [];
      for (const file of files) {
        const formData = new FormData();
        formData.append('file', await compressImage(file));
        const res = await api.post('/admin/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        urls.push(res.data.url);
      }
      
      setForm(prev => {
        const existing = prev.media_urls ? prev.media_urls.split(',').map(s => s.trim()).filter(Boolean) : [];
        return { ...prev, media_urls: [...existing, ...urls].join(',') };
      });
    } catch (err) {
      if (err.response?.status === 413) {
        setUploadError('Upload failed: File is too large for the server.');
      } else {
        setUploadError(err.response?.data?.error || 'Upload failed');
      }
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Manage Projects</h1>
        <p className={styles.pageSubtitle}>Showcase your best work</p>
      </div>
      
      {message.text && (
        <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {message.text}
        </div>
      )}

      <div className={styles.formCard} style={{ marginBottom: 24 }}>
        <div className="input-group">
          <label>Featured Projects Description</label>
          <textarea
            value={sectionDescription}
            onChange={(e) => setSectionDescription(e.target.value)}
            placeholder="Subtitle for Featured Projects section"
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
        ➕ Add Project
      </button>
      
      <div className={styles.formCard}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              <th>Title</th>
              <th>Tech Stack</th>
              <th>Featured</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.ID || project.id}>
                <td style={{ fontWeight: 600 }}>{project.title}</td>
                <td>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {(project.tech_stack || '').split(',').filter(Boolean).slice(0, 3).map((t, i) => (
                      <span key={i} className="badge">{t.trim()}</span>
                    ))}
                  </div>
                </td>
                <td>{project.featured ? '⭐' : '—'}</td>
                <td>
                  <div className={styles.tableActions}>
                    <button className="btn btn-outline btn-sm" onClick={() => handleEdit(project)}>✏️</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(project.ID || project.id)}>🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
            {projects.length === 0 && (
              <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>No projects yet. Click "Add Project" to get started.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      
      {showModal && (
        <div className={styles.modalOverlay} onClick={(e) => e.target === e.currentTarget && resetForm()}>
          <div className={styles.modal}>
            <h2 className={styles.modalTitle}>{editing ? 'Edit Project' : 'Add New Project'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label>Title</label>
                <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Project name" required />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="What does this project do?" rows={4} />
              </div>
              <div className="input-group">
                <label>Project Image</label>
                {form.image_url && <img src={resolveMediaUrl(form.image_url)} alt="Preview" className={styles.previewImage} />}
                <input type="file" accept="image/*" onChange={handleUpload} style={{ marginTop: 8 }} />
                <small style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block', marginTop: 4 }}>Max size: 5MB. Formats: JPG, PNG, WEBP, GIF.</small>
                <input type="text" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="Or paste image URL" style={{ marginTop: 8 }} />
              </div>
              <div className="input-group">
                <label>Live Demo URL</label>
                <input type="text" value={form.live_url} onChange={(e) => setForm({ ...form, live_url: e.target.value })} placeholder="https://..." />
              </div>
              <div className="input-group">
                <label>GitHub URL</label>
                <input type="text" value={form.github_url} onChange={(e) => setForm({ ...form, github_url: e.target.value })} placeholder="https://github.com/..." />
              </div>
              <div className="input-group">
                <label>Tech Stack (comma-separated)</label>
                <input type="text" value={form.tech_stack} onChange={(e) => setForm({ ...form, tech_stack: e.target.value })} placeholder="React, Go, SQLite" />
              </div>
              <div className="input-group">
                <label>Technical Details</label>
                <textarea value={form.technical_details} onChange={(e) => setForm({ ...form, technical_details: e.target.value })} placeholder="Explain the problem, technical challenges, and solution architecture..." rows={6} />
              </div>
              <div className="input-group">
                <label>Extra Media / Gallery (Comma-separated URLs)</label>
                <input type="text" value={form.media_urls} onChange={(e) => setForm({ ...form, media_urls: e.target.value })} placeholder="/uploads/img1.png, /uploads/img2.png" style={{ marginBottom: 8 }} />
                <input type="file" accept="image/*" multiple onChange={handleMultipleUpload} />
                <small style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>Upload architecture diagrams or UI screenshots (Max 5MB per image. Formats: JPG, PNG, WEBP, GIF).</small>
                {uploadError && <div style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '8px', padding: '8px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '4px' }}>{uploadError}</div>}
              </div>
              <div className="input-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
                  Featured Project
                </label>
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
