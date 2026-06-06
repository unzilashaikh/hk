import { useRef, useState } from 'react';
import { api } from '../../api/client';
import { mediaUrl } from '../../utils/mediaUrl';

export default function ImageUploadField({ label, value, onChange, required }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  async function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErr('');
    try {
      const { url } = await api.adminUploadImage(file);
      onChange(url);
    } catch (error) {
      setErr(error.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  const preview = value ? mediaUrl(value) : '';

  return (
    <div className="admin-upload-field">
      <span className="admin-upload-label">
        {label}
        {required ? ' *' : ''}
      </span>
      {preview && (
        <div className="admin-upload-preview">
          <img src={preview} alt="" />
        </div>
      )}
      <div className="admin-upload-actions">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="admin-upload-input"
          onChange={onFile}
        />
        <button
          type="button"
          className="admin-btn admin-btn-primary"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? 'Uploading…' : preview ? 'Change image' : 'Upload image'}
        </button>
        {preview && (
          <button
            type="button"
            className="admin-btn admin-btn-ghost"
            onClick={() => onChange('')}
          >
            Remove
          </button>
        )}
      </div>
      {err && <p className="admin-upload-error">{err}</p>}
    </div>
  );
}
