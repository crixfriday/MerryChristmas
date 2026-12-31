const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT = __dirname;

app.disable('x-powered-by');

app.use('/assets', express.static(path.join(ROOT, 'assets')));
app.use('/css', express.static(path.join(ROOT, 'css')));
app.use('/js', express.static(path.join(ROOT, 'js')));

app.get('/manifest.webmanifest', (_req, res) => {
  res.type('application/manifest+json');
  res.sendFile(path.join(ROOT, 'manifest.webmanifest'));
});

app.get('/firebase-applet-config.json', (_req, res) => {
  res.type('application/json');
  res.sendFile(path.join(ROOT, 'firebase-applet-config.json'));
});

app.get('/boxing.html', (_req, res) => {
  res.sendFile(path.join(ROOT, 'boxing.html'));
});

app.get('/match.html', (_req, res) => {
  res.sendFile(path.join(ROOT, 'match.html'));
});

app.get(['/', '/index.html'], (_req, res) => {
  res.sendFile(path.join(ROOT, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
