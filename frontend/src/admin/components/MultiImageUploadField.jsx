import { useRef, useState } from 'react';
import { api } from '../../api/client';
import { mediaUrl } from '../../utils/mediaUrl';

export default function MultiImageUploadField({ label, value = [], onChange }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  async function onFiles(e) {
    const files = [...(e.target.files || [])];
    if (!files.length) return;
    setUploading(true);
    setErr('');
    try {
      const { urls } = await api.adminUploadImages(files);
      onChange([...value, ...urls]);
    } catch (error) {
      setErr(error.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function removeAt(index) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div className="admin-upload-field">
      <span className="admin-upload-label">{label}</span>
      {value.length > 0 && (
        <div className="admin-upload-grid">
          {value.map((src, index) => (
            <div key={`${src}-${index}`} className="admin-upload-grid-item">
              <img src={mediaUrl(src)} alt="" />
              <button
                type="button"
                className="admin-upload-remove"
                aria-label="Remove image"
                onClick={() => removeAt(index)}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
      <div className="admin-upload-actions">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="admin-upload-input"
          onChange={onFiles}
        />
        <button
          type="button"
          className="admin-btn admin-btn-primary"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          {uploading ? 'Uploading…' : 'Upload images'}
        </button>
      </div>
      <p className="admin-upload-hint">Select one or more photos — visitors can preview them on the site.</p>
      {err && <p className="admin-upload-error">{err}</p>}
    </div>
  );
}
