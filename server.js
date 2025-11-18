// Simple upload server to save files into the local assets/ folder
// Usage: node server.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// ensure assets folder exists
const assetsDir = path.join(__dirname, 'assets');
if(!fs.existsSync(assetsDir)) fs.mkdirSync(assetsDir, { recursive: true });

// configure multer to store files in assets with timestamped names
const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, assetsDir); },
  filename: function (req, file, cb) {
    const safe = file.originalname.replace(/[^a-z0-9\.\-_]/gi, '_');
    const name = Date.now() + '-' + safe;
    cb(null, name);
  }
});
const upload = multer({ storage });

// serve static files (so saved assets are accessible)
app.use(express.static(__dirname));

// upload endpoint
app.post('/upload', upload.array('files'), (req, res) => {
  if(!req.files || req.files.length === 0) return res.status(400).json({ error: 'no files' });
  const results = req.files.map(f => ({ filename: f.filename, url: '/assets/' + f.filename }));
  res.json({ files: results });
});

app.listen(PORT, ()=> console.log(`Upload server running at http://localhost:${PORT}/ — uploads saved to ${assetsDir}`));
