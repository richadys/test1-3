// server.js - Simple server for Ride On Bus Finder
const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to serve static files (CSS, JS, HTML)
app.use(express.static(path.join(__dirname)));

// Parse JSON bodies for POST requests
app.use(express.json());

// Endpoint to get buses.json
app.get('/buses.json', (req, res) => {
  const filePath = path.join(__dirname, 'buses.json');
  fs.readFile(filePath, 'utf8', (err, data) => {
    if (err) return res.status(500).send({ error: 'Failed to load buses' });
    res.setHeader('Content-Type', 'application/json');
    res.send(data);
  });
});

// Optional endpoint to update buses (for adding or deleting buses dynamically)
app.post('/buses.json', (req, res) => {
  const buses = req.body;
  const filePath = path.join(__dirname, 'buses.json');
  fs.writeFile(filePath, JSON.stringify(buses, null, 2), 'utf8', err => {
    if (err) return res.status(500).send({ error: 'Failed to update buses' });
    res.send({ success: true, buses });
  });
});

// Fallback for SPA routing (optional)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

