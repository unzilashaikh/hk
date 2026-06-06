import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import AdminPageShell from './AdminPageShell';

export default function MessagesAdmin() {
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    try {
      setMessages(await api.adminGetMessages());
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function markRead(id) {
    await api.adminMarkMessageRead(id);
    load();
  }

  async function remove(id) {
    if (!confirm('Delete this message?')) return;
    await api.adminDeleteMessage(id);
    load();
  }

  return (
    <AdminPageShell title="Contact messages">
      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-panel">
        {messages.length === 0 ? (
          <p className="admin-muted" style={{ margin: 0 }}>No messages yet.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Message</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {messages.map((m) => (
                  <tr key={m.id} className={m.read ? '' : 'unread'}>
                    <td>{new Date(m.createdAt).toLocaleString('en-PK')}</td>
                    <td>
                      {m.name}
                      {!m.read && <span className="admin-badge"> New</span>}
                    </td>
                    <td>{m.phone}</td>
                    <td>{m.email}</td>
                    <td style={{ maxWidth: 220 }}>{m.message}</td>
                    <td>
                      <div className="admin-actions">
                        {!m.read && (
                          <button
                            type="button"
                            className="admin-btn admin-btn-ghost admin-btn-sm"
                            onClick={() => markRead(m.id)}
                          >
                            Mark read
                          </button>
                        )}
                        <button
                          type="button"
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          onClick={() => remove(m.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminPageShell>
  );
}
