import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { filePublicPath, uploadMultiple, uploadSingle } from '../lib/upload.js';

const router = Router();

function handleSingle(req, res) {
  if (!req.file) return res.status(400).json({ error: 'No image file provided' });
  const url = filePublicPath(req.file.filename);
  res.status(201).json({ url, urls: [url] });
}

function handleMultiple(req, res) {
  if (!req.files?.length) return res.status(400).json({ error: 'No image files provided' });
  const urls = req.files.map((f) => filePublicPath(f.filename));
  res.status(201).json({ urls });
}

router.post('/upload', requireAuth, (req, res) => {
  uploadSingle(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    handleSingle(req, res);
  });
});

router.post('/upload/multiple', requireAuth, (req, res) => {
  uploadMultiple(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    handleMultiple(req, res);
  });
});

export default router;
