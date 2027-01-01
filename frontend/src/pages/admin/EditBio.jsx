import { useState, useEffect } from 'react';
import api from '../../api/client';
import styles from '../../styles/admin.module.css';
import { resolveMediaUrl } from '../../utils/media';
import { compressImage } from '../../utils/image';

const DEFAULT_FEATURES = [
  { icon: '💻', title: 'Builder Mindset', desc: 'I build real projects with real code, from open-source tools to production applications.' },
  { icon: '🎨', title: 'Creative Design', desc: 'Combining aesthetics with functionality to create memorable user experiences.' },
  { icon: '🚀', title: 'Modern Stack', desc: 'Working with cutting-edge technologies to deliver performant, scalable solutions.' },
  { icon: '🤝', title: 'Team Player', desc: 'Experience collaborating in teams, sharing knowledge, and growing together.' },
];

function parseFeatures(value) {
  if (!value) return DEFAULT_FEATURES;
  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_FEATURES;
    return parsed.map((item) => ({
      icon: item?.icon || '',
      title: item?.title || '',
      desc: item?.desc || '',
    }));
  } catch {
    return DEFAULT_FEATURES;
  }
}

export default function EditBio() {
  const [form, setForm] = useState({
    full_name: '',
    tagline: '',
    hero_description: '',
    skills_description: '',
    projects_description: '',
    experience_description: '',
    open_to_opportunities: true,
    projects_built: 5,
    years_experience: 3,
    technologies_count: 10,
    about: '',
    avatar_url: '',
    resume_url: '',
    about_features: '',
  });
  const [features, setFeatures] = useState(DEFAULT_FEATURES);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [uploadError, setUploadError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/bio').then(res => {
      setForm({
        full_name: res.data.full_name || '',
        tagline: res.data.tagline || '',
        hero_description: res.data.hero_description || '',
        skills_description: res.data.skills_description || '',
        projects_description: res.data.projects_description || '',
        experience_description: res.data.experience_description || '',
        open_to_opportunities: res.data.open_to_opportunities !== false,
        projects_built: Number.isFinite(res.data.projects_built) ? res.data.projects_built : 5,
        years_experience: Number.isFinite(res.data.years_experience) ? res.data.years_experience : 3,
        technologies_count: Number.isFinite(res.data.technologies_count) ? res.data.technologies_count : 10,
        about: res.data.about || '',
        avatar_url: res.data.avatar_url || '',
        resume_url: res.data.resume_url || '',
        about_features: res.data.about_features || '',
      });
      setFeatures(parseFeatures(res.data.about_features));
    }).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    const payload = {
      ...form,
      about_features: JSON.stringify(features.map((item) => ({
        icon: item.icon,
        title: item.title,
        desc: item.desc,
      }))),
    };
    
    try {
      await api.put('/admin/bio', payload);
      setMessage({ type: 'success', text: 'Bio updated successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.error || 'Failed to update' });
    } finally {
      setLoading(false);
    }
  };

  const updateFeature = (index, key, value) => {
    setFeatures((prev) => prev.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  };

  const addFeature = () => {
    setFeatures((prev) => [...prev, { icon: '', title: '', desc: '' }]);
  };

  const removeFeature = (index) => {
    setFeatures((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async (e) => {
    setUploadError('');
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Avatar file too large (max 5MB).');
      return;
    }
    if (!file.type.startsWith('image/')) {
      setUploadError('Only image files are allowed for avatar.');
      return;
    }
    
    const formData = new FormData();
    formData.append('file', await compressImage(file));
    
    try {
      const res = await api.post('/admin/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setForm({ ...form, avatar_url: res.data.url });
      setMessage({ type: 'success', text: 'Avatar uploaded!' });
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
        <h1 className={styles.pageTitle}>Edit Bio</h1>
        <p className={styles.pageSubtitle}>Update your personal information</p>
      </div>
      
      {message.text && (
        <div className={`alert ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
          {message.text}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className={styles.formCard}>
          <div className="input-group">
            <label>Full Name</label>
            <input
              type="text"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder="Your full name"
            />
          </div>
          
          <div className="input-group">
            <label>Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              placeholder="e.g., Full Stack Developer"
            />
          </div>

          <div className="input-group">
            <label>Hero Description</label>
            <textarea
              value={form.hero_description}
              onChange={(e) => setForm({ ...form, hero_description: e.target.value })}
              placeholder="Short intro text shown in Hero section"
              rows={3}
            />
          </div>

          <div className="input-group">
            <label>Availability Badge</label>
            <button
              type="button"
              className={styles.toggle}
              onClick={() => setForm({ ...form, open_to_opportunities: !form.open_to_opportunities })}
              style={{ background: 'none', border: 'none', padding: 0 }}
            >
              <span className={`${styles.toggleSwitch} ${form.open_to_opportunities ? styles.toggleActive : ''}`} />
              <span className={styles.toggleLabel}>
                {form.open_to_opportunities ? 'ON - Show OPEN TO OPPORTUNITIES' : 'OFF - Hide OPEN TO OPPORTUNITIES'}
              </span>
            </button>
          </div>

          <div className="input-group">
            <label>About</label>
            <textarea
              value={form.about}
              onChange={(e) => setForm({ ...form, about: e.target.value })}
              placeholder="Tell visitors about yourself..."
              rows={6}
            />
          </div>
          
          <div className="input-group">
            <label>Avatar</label>
            {form.avatar_url && (
              <img src={resolveMediaUrl(form.avatar_url)} alt="Avatar" className={styles.previewImage} />
            )}
            <input type="file" accept="image/*" onChange={handleUpload} style={{ marginTop: 8 }} />
            <small style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block', marginTop: 4 }}>Max size: 5MB. Formats: JPG, PNG, WEBP.</small>
            {uploadError && <div style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '8px', padding: '8px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '4px' }}>{uploadError}</div>}
          </div>
          
          <div className="input-group">
            <label>Resume URL</label>
            {form.resume_url && (
              <div style={{ marginBottom: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
                <a
                  href={resolveMediaUrl(form.resume_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: 'var(--accent)', fontSize: '0.9rem', fontWeight: 500 }}
                >
                  📄 View Current Resume
                </a>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  style={{ padding: '2px 8px', fontSize: '0.75rem' }}
                  onClick={() => setForm({ ...form, resume_url: '' })}
                >
                  ✕ Remove
                </button>
              </div>
            )}
            <input
              type="text"
              value={form.resume_url}
              onChange={(e) => setForm({ ...form, resume_url: e.target.value })}
              placeholder="Link to your resume PDF or upload below"
            />
            <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 10 }}>
              <label
                className="btn btn-outline btn-sm"
                style={{ cursor: 'pointer', margin: 0 }}
              >
                📎 Upload PDF
                <input
                  type="file"
                  accept=".pdf"
                  style={{ display: 'none' }}
                  onChange={async (e) => {
                    setUploadError('');
                    const file = e.target.files[0];
                    if (!file) return;
                    if (file.size > 10 * 1024 * 1024) {
                      setUploadError('File too large (max 10MB)');
                      return;
                    }
                    const fd = new FormData();
                    fd.append('file', file);
                    try {
                      const res = await api.post('/admin/upload', fd, {
                        headers: { 'Content-Type': 'multipart/form-data' }
                      });
                      setForm({ ...form, resume_url: res.data.url });
                      setMessage({ type: 'success', text: 'Resume uploaded!' });
                    } catch (err) {
                      if (err.response?.status === 413) {
                        setUploadError('Upload failed: File is too large for the server.');
                      } else {
                        setUploadError(err.response?.data?.error || 'Upload failed');
                      }
                    }
                  }}
                />
              </label>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                PDF, max 10MB
              </span>
            </div>
            {uploadError && <div style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '8px', padding: '8px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '4px' }}>{uploadError}</div>}
          </div>

          <div className="input-group">
            <label>About Feature Cards (right side)</label>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 12 }}>
              You can edit cards shown on the right side of About section.
            </p>
            <div style={{ display: 'grid', gap: 14 }}>
              {features.map((item, index) => (
                <div key={index} style={{ border: '1px solid var(--border-subtle)', borderRadius: 12, padding: 14 }}>
                  <div style={{ display: 'grid', gap: 10 }}>
                    <input
                      type="text"
                      value={item.icon}
                      onChange={(e) => updateFeature(index, 'icon', e.target.value)}
                      placeholder="Icon: FaLaptopCode, FaGraduationCap, FaBriefcase, FaRocket, or an emoji"
                    />
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => updateFeature(index, 'title', e.target.value)}
                      placeholder="Card title"
                    />
                    <textarea
                      value={item.desc}
                      onChange={(e) => updateFeature(index, 'desc', e.target.value)}
                      placeholder="Card description"
                      rows={3}
                    />
                    <div>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => removeFeature(index)}
                        disabled={features.length <= 1}
                      >
                        Remove Card
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button type="button" className="btn btn-outline btn-sm" style={{ marginTop: 10 }} onClick={addFeature}>
              + Add Card
            </button>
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
