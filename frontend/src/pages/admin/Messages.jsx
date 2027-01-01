import { useState, useEffect } from 'react';
import api from '../../api/client';
import styles from '../../styles/admin.module.css';

export default function Messages() {
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const res = await api.get('/admin/messages');
      setMessages(res.data || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const openMessage = async (msg) => {
    try {
      const res = await api.get(`/admin/messages/${msg.ID || msg.id}`);
      setSelected(res.data);
      // Update local state to mark as read
      setMessages(prev => prev.map(m =>
        (m.ID || m.id) === (msg.ID || msg.id) ? { ...m, read: true } : m
      ));
    } catch {
      // silent
    }
  };

  const toggleRead = async (id) => {
    try {
      const res = await api.put(`/admin/messages/${id}/toggle-read`);
      setMessages(prev => prev.map(m =>
        (m.ID || m.id) === id ? { ...m, read: res.data.read } : m
      ));
      if (selected && (selected.ID || selected.id) === id) {
        setSelected(prev => ({ ...prev, read: res.data.read }));
      }
    } catch {
      // silent
    }
  };

  const deleteMessage = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await api.delete(`/admin/messages/${id}`);
      setMessages(prev => prev.filter(m => (m.ID || m.id) !== id));
      if (selected && (selected.ID || selected.id) === id) {
        setSelected(null);
      }
    } catch {
      // silent
    }
  };

  const batchDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} messages?`)) return;
    try {
      await api.post('/admin/messages/batch-delete', { ids: selectedIds });
      setMessages(prev => prev.filter(m => !selectedIds.includes(m.ID || m.id)));
      setSelectedIds([]);
      if (selected && selectedIds.includes(selected.ID || selected.id)) {
        setSelected(null);
      }
    } catch {
      // silent
    }
  };

  const toggleSelectId = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === messages.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(messages.map(m => m.ID || m.id));
    }
  };

  const unreadCount = messages.filter(m => !m.read).length;

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  if (loading) {
    return (
      <div>
        <div className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>📬 Messages</h1>
          <p className={styles.pageSubtitle}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>
          📬 Messages
          {unreadCount > 0 && (
            <span style={{
              background: 'var(--accent)',
              color: '#fff',
              fontSize: '0.7rem',
              padding: '3px 10px',
              borderRadius: 999,
              marginLeft: 10,
              verticalAlign: 'middle',
              fontWeight: 700,
            }}>
              {unreadCount} new
            </span>
          )}
        </h1>
        <p className={styles.pageSubtitle}>
          Messages from your portfolio contact form
        </p>
      </div>

      {messages.length === 0 ? (
        <div className={styles.formCard} style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>📭</div>
          <h3 style={{ marginBottom: 8, color: 'var(--text-primary)' }}>No messages yet</h3>
          <p style={{ color: 'var(--text-muted)' }}>
            When visitors send you a message through your portfolio, it will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Toolbar */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 16,
            flexWrap: 'wrap',
          }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <input
                type="checkbox"
                checked={selectedIds.length === messages.length && messages.length > 0}
                onChange={toggleSelectAll}
                style={{ accentColor: 'var(--accent)' }}
              />
              Select All
            </label>
            {selectedIds.length > 0 && (
              <button className="btn btn-danger btn-sm" onClick={batchDelete}>
                🗑️ Delete ({selectedIds.length})
              </button>
            )}
            <span style={{ marginLeft: 'auto', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              {messages.length} message{messages.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: selected ? '1fr 1.2fr' : '1fr', gap: 20 }}>
            {/* Message List */}
            <div style={{ display: 'grid', gap: 8, alignContent: 'start' }}>
              {messages.map((msg) => {
                const id = msg.ID || msg.id;
                const isSelected = selected && (selected.ID || selected.id) === id;
                return (
                  <div
                    key={id}
                    className={styles.formCard}
                    style={{
                      padding: '16px 18px',
                      cursor: 'pointer',
                      borderColor: isSelected ? 'var(--accent)' : undefined,
                      background: isSelected ? 'var(--accent-light, rgba(0,210,211,0.05))' : undefined,
                      opacity: msg.read ? 0.75 : 1,
                      transition: 'all 0.2s ease',
                    }}
                    onClick={() => openMessage(msg)}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(id)}
                        onChange={(e) => { e.stopPropagation(); toggleSelectId(id); }}
                        onClick={(e) => e.stopPropagation()}
                        style={{ accentColor: 'var(--accent)' }}
                      />
                      {!msg.read && (
                        <span style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: 'var(--accent)',
                          flexShrink: 0,
                        }} />
                      )}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'baseline',
                          gap: 8,
                        }}>
                          <strong style={{
                            fontSize: '0.95rem',
                            color: 'var(--text-primary)',
                            fontWeight: msg.read ? 500 : 700,
                          }}>
                            {msg.name}
                          </strong>
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                            {formatDate(msg.CreatedAt || msg.created_at)}
                          </span>
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--accent)', marginBottom: 2 }}>
                          {msg.email}
                        </div>
                        <div style={{
                          fontSize: '0.85rem',
                          color: 'var(--text-muted)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}>
                          {msg.message}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Message Detail */}
            {selected && (
              <div className={styles.formCard} style={{ padding: 28, alignSelf: 'start', position: 'sticky', top: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                  <div>
                    <h2 style={{ fontSize: '1.3rem', margin: 0, color: 'var(--text-primary)' }}>
                      {selected.name}
                    </h2>
                    <a href={`mailto:${selected.email}`} style={{ fontSize: '0.9rem', color: 'var(--accent)' }}>
                      {selected.email}
                    </a>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
                      {new Date(selected.CreatedAt || selected.created_at).toLocaleString('id-ID', {
                        day: 'numeric', month: 'long', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </div>
                  </div>
                  <button
                    onClick={() => setSelected(null)}
                    style={{
                      background: 'none',
                      border: 'none',
                      fontSize: '1.2rem',
                      cursor: 'pointer',
                      color: 'var(--text-muted)',
                      padding: 4,
                    }}
                  >
                    ✕
                  </button>
                </div>

                <div style={{
                  padding: 20,
                  background: 'var(--bg-primary)',
                  borderRadius: 10,
                  border: '1px solid var(--border-subtle)',
                  lineHeight: 1.8,
                  color: 'var(--text-primary)',
                  whiteSpace: 'pre-wrap',
                  marginBottom: 20,
                  fontSize: '0.95rem',
                }}>
                  {selected.message}
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <a
                    href={`mailto:${selected.email}?subject=Re: Message from ${selected.name}&body=%0A%0A---%0AOriginal message:%0A${encodeURIComponent(selected.message)}`}
                    className="btn btn-primary btn-sm"
                  >
                    ✉️ Reply via Email
                  </a>
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => toggleRead(selected.ID || selected.id)}
                  >
                    {selected.read ? '📩 Mark Unread' : '📭 Mark Read'}
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => deleteMessage(selected.ID || selected.id)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
